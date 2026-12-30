export const DEFAULT_BASE_URL = "https://api.cleanpayload.com";
export const DIRECT_API_URL = "https://cleanpayload.com/direct-api";
export const PRICING_URL = DIRECT_API_URL + "#plans";
export const PLAYGROUND_URL = "https://cleanpayload.com/playground";
export const FREE_TOOLS_URL = "https://cleanpayload.com/tools";
export const VERSION = "1.1.1";
export function loadConfig(env = process.env) {
    const baseUrl = ((env.CLEANPAYLOAD_API_BASE_URL || "").trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
    const t = Number(env.CLEANPAYLOAD_TIMEOUT_MS);
    return {
        apiKey: env.CLEANPAYLOAD_API_KEY?.trim() || undefined,
        baseUrl,
        timeoutMs: Number.isFinite(t) && t > 0 ? t : 60_000,
    };
}
const FREE_OPTION = "To try CleanPayload free without a key, use the browser playground at " + PLAYGROUND_URL + " or the free web tools at " + FREE_TOOLS_URL + ".";
/** Values left over from setup snippets. */
const PLACEHOLDER_KEYS = new Set(["your-cleanpayload-api-key", "your-api-key", "your_api_key", "<your-api-key>", "cp_live_..."]);
function errorText(message, extra = {}) {
    return JSON.stringify({ error: message, ...extra }, null, 2);
}
/** Pull the machine-readable error code out of an API error body. */
function errorCode(body) {
    if (!body || typeof body !== "object")
        return "";
    const b = body;
    if (typeof b.error === "string")
        return b.error;
    const d = b.detail;
    return d && typeof d === "object" && typeof d.error === "string" ? d.error : "";
}
const CODE_HINTS = {
    company_not_found: 'Try sec_edgar_filings with endpoint "search" and the company name in q to find the right ticker or cik.',
    invalid_ticker: 'If this is a company name, use endpoint "search" with q instead.',
    not_a_feed: 'Call feed_parser with endpoint "discover" and the same url to find the site\'s feeds.',
    not_a_pdf: "Pass a direct link to the PDF file. For an HTML page, use webpage_to_markdown instead.",
    encrypted_pdf: "Retry with the PDF's password in the password argument.",
    file_too_large: "Try a smaller file; this one is over the API's size limit.",
};
function explainStatus(status, code, headers) {
    const hint = Object.prototype.hasOwnProperty.call(CODE_HINTS, code) ? CODE_HINTS[code] : undefined;
    switch (status) {
        case 401:
            return "CleanPayload rejected the API key (HTTP 401). Check that CLEANPAYLOAD_API_KEY holds the complete Direct API key (it starts with cp_live_) with no extra quotes or spaces, then restart the MCP client. Get a key at " + PRICING_URL + ". " + FREE_OPTION;
        case 403:
            return "CleanPayload rejected the API key (HTTP 403) or blocked this request. Check that CLEANPAYLOAD_API_KEY is set to a valid Direct API key from " + PRICING_URL + ". If the key is correct, contact contact@cleanpayload.com.";
        case 402:
            if (code === "subscription_inactive") {
                return "This API key's subscription is not active (HTTP 402). Do not retry. Renew or pick a plan at " + PRICING_URL + ". " + FREE_OPTION;
            }
            return "Payment required or quota exhausted (HTTP 402). Nothing was charged. Do not retry the same call with the same key. Check remaining quota with the cleanpayload_usage tool; if some requests remain, a smaller bulk call can still work. Otherwise get more requests at " + PRICING_URL + ". " + FREE_OPTION;
        case 429: {
            const retry = headers.get("retry-after");
            const wait = retry ? ("; retry after " + retry + (/^\d+$/.test(retry) ? " seconds" : "")) : "; wait about a minute before retrying";
            return "Rate limit reached (HTTP 429)" + wait + ". Do not retry immediately. Send fewer calls in parallel or use a bulk endpoint where one exists; a bulk call uses only one slot of the per-minute limit, but each item still uses one request from your quota. See faster plans at " + PRICING_URL + ".";
        }
        case 404:
            return hint
                ? "Nothing was found (HTTP 404). " + hint
                : "Not found (HTTP 404). The requested target or endpoint does not exist; check the input before retrying.";
        default:
            if (hint)
                return "CleanPayload API returned HTTP " + status + ". " + hint;
            if (status === 502 || status === 504) {
                return "CleanPayload API error (HTTP " + status + "). The target site or the API may be unavailable. Retry once after a short pause; if it fails again, check the input or see https://cleanpayload.com/status.";
            }
            if (status >= 500)
                return "CleanPayload API error (HTTP " + status + "). Retry once after a short pause; live status: https://cleanpayload.com/status.";
            if (status === 400 || status === 422)
                return "CleanPayload API could not process this input (HTTP " + status + "). Fix the arguments using the details below before retrying.";
            return "CleanPayload API returned HTTP " + status + ".";
    }
}
function missingKey(placeholder) {
    return {
        ok: false,
        text: errorText((placeholder
            ? "CLEANPAYLOAD_API_KEY still holds the placeholder from the setup snippet."
            : "CLEANPAYLOAD_API_KEY is not set.") +
            " A Direct All-Access API key is needed to run this tool. Set it in the env section of this MCP server's client config and restart the client.", {
            code: "missing_api_key",
            get_api_key: PRICING_URL,
            try_free: FREE_OPTION,
            free_playground: PLAYGROUND_URL,
            free_tools: FREE_TOOLS_URL,
        }),
    };
}
export async function callApi(cfg, method, path, query = {}, body) {
    if (!cfg.apiKey)
        return missingKey(false);
    if (cfg.baseUrl === DEFAULT_BASE_URL && PLACEHOLDER_KEYS.has(cfg.apiKey.toLowerCase()))
        return missingKey(true);
    let url;
    try {
        url = new URL(cfg.baseUrl + path);
    }
    catch {
        return { ok: false, text: errorText("CLEANPAYLOAD_API_BASE_URL is not a valid URL. Remove it to use " + DEFAULT_BASE_URL + ".") };
    }
    for (const [k, v] of Object.entries(query)) {
        if (v === undefined || v === null)
            continue;
        url.searchParams.set(k, Array.isArray(v) ? v.join(",") : String(v));
    }
    // Server-side usage measurement relies on this exact "<name>/<version>" User-Agent.
    const headers = {
        "X-API-Key": cfg.apiKey,
        Accept: "application/json",
        "User-Agent": "cleanpayload-mcp-server/" + VERSION,
    };
    if (method === "POST")
        headers["Content-Type"] = "application/json";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
    try {
        const res = await fetch(url, {
            method,
            headers,
            body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
            signal: controller.signal,
        });
        const raw = await res.text();
        let pretty = raw;
        let parsed;
        try {
            parsed = JSON.parse(raw);
            pretty = JSON.stringify(parsed, null, 2);
        }
        catch {
            /* leave non-JSON bodies as-is */
        }
        if (!res.ok) {
            const parts = [explainStatus(res.status, errorCode(parsed), res.headers)];
            const isHtml = parsed === undefined && /^\s*(<!doctype html|<html)/i.test(raw);
            if (pretty.trim() && !isHtml)
                parts.push(pretty.length > 4000 ? pretty.slice(0, 4000) + "\n... (truncated)" : pretty);
            return { ok: false, status: res.status, text: parts.join("\n\n") };
        }
        return { ok: true, status: res.status, text: pretty };
    }
    catch (err) {
        const e = err;
        if (e.name === "AbortError") {
            return {
                ok: false,
                text: errorText("Request to CleanPayload timed out after " + cfg.timeoutMs + " ms.", {
                    hint: "The target may be slow. Try a smaller request (fewer bulk items, pages or links) or raise CLEANPAYLOAD_TIMEOUT_MS in the server config.",
                }),
            };
        }
        // Never echo the key, which fetch can include in some header errors.
        const detail = String(e.message).split(cfg.apiKey).join("[redacted]");
        return {
            ok: false,
            text: errorText("Could not reach the CleanPayload API at " + cfg.baseUrl + ": " + detail, {
                hint: "Check the network connection and that CLEANPAYLOAD_API_KEY has no stray characters. Live status: https://cleanpayload.com/status.",
            }),
        };
    }
    finally {
        clearTimeout(timer);
    }
}
