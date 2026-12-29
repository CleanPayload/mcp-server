import { isIP } from "node:net";
import { paramsOf } from "./tools.js";
const DNS_TYPES = ["A", "AAAA", "MX", "NS", "TXT", "CAA", "CNAME", "SOA"];
const q = (k) => '"' + k + '"';
function present(v) {
    if (v === undefined || v === null)
        return false;
    if (Array.isArray(v))
        return v.length > 0;
    return !(typeof v === "string" && v.trim() === "");
}
function satisfied(op, args) {
    if (paramsOf(op).some((p) => p.required && !present(args[p.name])))
        return false;
    return !op.oneOf || op.oneOf.some((k) => present(args[k]));
}
/**
 * Pick the endpoint for a call. An explicit 'endpoint' always wins. Without one, switch away from
 * the default only when the arguments clearly belong to a single other endpoint, for example
 * 'urls' without 'url' means "bulk".
 */
export function selectOperation(tool, args) {
    if (typeof args.endpoint === "string")
        return tool.operations.find((o) => o.key === args.endpoint);
    const fallback = tool.operations[0];
    if (tool.name === "ip_geolocation_threat_intel") {
        if (present(args.asn) && !present(args.ip) && !present(args.ips))
            return tool.operations.find((o) => o.key === "asn");
        if (present(args.ip) || present(args.asn))
            return fallback;
    }
    else if (satisfied(fallback, args)) {
        return fallback;
    }
    const fallbackNames = new Set(paramsOf(fallback).map((p) => p.name));
    const matches = tool.operations.slice(1).filter((op) => paramsOf(op).some((p) => p.required && !fallbackNames.has(p.name) && present(args[p.name])) && satisfied(op, args));
    return matches.length === 1 ? matches[0] : fallback;
}
function exampleFor(op) {
    const ex = { ...(op.example ?? {}) };
    if (!op.example) {
        ex.endpoint = op.key;
        const first = paramsOf(op).find((p) => p.required) ?? paramsOf(op).find((p) => op.oneOf?.includes(p.name));
        if (first) {
            const value = first.name === "url" && op.key === "discover" ? "https://stripe.com/blog" : sample(first);
            if (value === undefined)
                return "";
            ex[first.name] = value;
        }
    }
    return " Example: " + JSON.stringify(ex);
}
/** Pull the first example out of a parameter description, for error messages. */
function sample(p) {
    if (p.type === "string[]") {
        const m = /\[[^\]]*\]/.exec(p.description);
        try {
            return m ? JSON.parse(m[0]) : undefined;
        }
        catch {
            return undefined;
        }
    }
    const m = /(?:e\.g\.|such as) "?([^\s",]+(?:\.?[^\s",]+)*)/.exec(p.description);
    return m ? m[1].replace(/[.,;)]+$/, "") : undefined;
}
function rangeOf(p) {
    return p.max === undefined ? "at least " + p.min : (p.min ?? 0) + "-" + p.max;
}
function checkParam(p, v, where) {
    if (p.type === "integer" && typeof v === "number") {
        if ((p.min !== undefined && v < p.min) || (p.max !== undefined && v > p.max)) {
            return p.name + " must be " + rangeOf(p) + where + " (got " + v + ").";
        }
        if (p.allowed && !p.allowed.includes(v))
            return p.name + " must be one of " + p.allowed.join(", ") + " (got " + v + ").";
    }
    if (p.type === "string" && typeof v === "string" && p.max !== undefined && [...v].length > p.max) {
        return p.name + " must be at most " + p.max + " characters (got " + [...v].length + ").";
    }
    if (Array.isArray(v)) {
        if (p.max !== undefined && v.length > p.max) {
            return p.name + " accepts at most " + p.max + " items per call (got " + v.length + "). Split the list into batches of " + p.max + " or fewer.";
        }
        if (p.allowed) {
            const bad = v.filter((x) => !p.allowed.includes(x));
            if (bad.length)
                return p.name + " has unsupported value " + bad.map((x) => JSON.stringify(x)).join(", ") + ". Allowed values: " + p.allowed.join(", ") + ".";
        }
    }
    return null;
}
function looksLikeIp(raw) {
    let s = raw.trim();
    if (s.startsWith("[") && s.includes("]"))
        s = s.slice(1, s.indexOf("]"));
    if (s.includes("%"))
        s = s.split("%")[0];
    return isIP(s) !== 0;
}
/** Format rules that mirror what the public API rejects, so a doomed call costs no quota. */
function checkFormat(tool, op, a) {
    const str = (k) => (typeof a[k] === "string" ? a[k] : undefined);
    const url = str("url")?.trim().replace(/^["']+|["']+$/g, "");
    if (url !== undefined) {
        const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(url)?.[1].toLowerCase();
        if (scheme && ["file", "ftp", "data", "mailto", "javascript"].includes(scheme)) {
            return 'url must be a public http or https URL (got "' + scheme + ':"). Local files and other schemes are not supported.' + exampleFor(op);
        }
        if (/^(\/(?!\/)|~[/\\]|\.\.?[/\\]|[a-zA-Z]:[\\/])/.test(url)) {
            return "url looks like a local file path. Only public http or https URLs are supported." + exampleFor(op);
        }
    }
    switch (tool) {
        case "domain_email_health": {
            const types = str("types");
            if (types) {
                const bad = types.split(",").map((t) => t.trim().toUpperCase()).filter((t) => t && !DNS_TYPES.includes(t));
                if (bad.length)
                    return "types has unsupported DNS record type " + bad.map(q).join(", ") + ". Use a comma-separated list from: " + DNS_TYPES.join(", ") + ".";
            }
            break;
        }
        case "webpage_to_markdown":
            if (op.key === "chunks" || (op.key === "bulk" && a.mode === "chunks")) {
                const size = typeof a.chunk_size === "number" ? a.chunk_size : 1200;
                const overlap = typeof a.overlap === "number" ? a.overlap : 150;
                const limit = Math.floor(size / 2);
                if (overlap > limit) {
                    return "overlap " + overlap + (a.overlap === undefined ? " (the default)" : "") + " is too large for chunk_size " + size + ". Set overlap between 0 and " + limit + " (half of chunk_size).";
                }
            }
            break;
        case "sec_edgar_filings": {
            const t = str("ticker")?.trim();
            const c = str("cik")?.trim();
            if (t) {
                if (t.length > 20 || !/^[A-Za-z0-9.\-/ ]+$/.test(t)) {
                    return 'ticker "' + t + '" is not a valid ticker symbol (e.g. AAPL). To look up a company by name, use {"endpoint": "search", "q": ' + JSON.stringify(t.slice(0, 100)) + "}.";
                }
            }
            else if (c && !/^(?:CIK)?\s*0*(\d{1,10})$/i.test(c)) {
                return 'cik must be the numeric SEC CIK, e.g. "320193" (got "' + c + '"). Put ticker symbols in ticker, or search by name with endpoint "search".';
            }
            break;
        }
        case "ip_geolocation_threat_intel": {
            const ip = str("ip");
            const asn = str("asn")?.trim();
            if (ip !== undefined && !looksLikeIp(ip)) {
                const extra = /[g-z]/i.test(ip) ? ' For a domain, first get its A record with domain_email_health (endpoint "dns", types "A").' : "";
                return 'ip "' + ip + '" is not a valid IPv4 or IPv6 address. Pass only the address, e.g. 8.8.8.8 or 2606:4700:4700::1111.' + extra;
            }
            if (ip === undefined && asn) {
                let s = asn.toUpperCase();
                if (s.startsWith("AS"))
                    s = s.slice(2);
                if (/^[\x00-\x7f]*$/.test(s) && (!/^\d+$/.test(s) || Number(s) < 1 || Number(s) > 4294967295)) {
                    return 'asn "' + asn + '" is not a valid ASN. Use a form like "AS15169" or "15169".';
                }
            }
            break;
        }
    }
    return null;
}
/** Split arguments for one endpoint and validate them before spending a request. */
export function prepareCall(tool, op, input, route, strictFormats) {
    const args = { ...input };
    // The phone API uses two names for the same setting.
    if (tool.name === "phone_number_validator") {
        if (op.key === "bulk" && !present(args.default_region) && present(args.region))
            args.default_region = args.region;
        if (op.key === "validate" && !present(args.region) && present(args.default_region))
            args.region = args.default_region;
    }
    const query = {};
    const body = {};
    const missing = [];
    const collect = (list, out) => {
        for (const p of list ?? []) {
            const v = args[p.name];
            if (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0) || (p.required && !present(v))) {
                if (p.required)
                    missing.push(p);
            }
            else
                out[p.name] = v;
        }
    };
    collect(op.query, query);
    collect(op.body, body);
    const fail = (error) => ({ query, body, error });
    const multi = tool.operations.length > 1;
    const target = multi ? "endpoint " + q(op.key) + " (" + route + ")" : tool.name + " (" + route + ")";
    if (missing.length) {
        const names = new Set(paramsOf(op).map((p) => p.name));
        const stray = Object.keys(args).filter((k) => k !== "endpoint" && !names.has(k) && present(args[k]));
        let msg = "Missing required argument" + (missing.length > 1 ? "s" : "") + " for " + target + ": " + missing.map((p) => p.name).join(", ") + ".";
        for (const p of missing)
            msg += "\n" + p.name + ": " + p.description;
        if (stray.length) {
            const others = tool.operations.filter((o) => paramsOf(o).some((p) => p.name === stray[0])).map((o) => o.key);
            msg += "\n" + stray.join(", ") + " is not used by " + q(op.key) + (others.length ? '. Did you mean endpoint ' + others.map(q).join(" or ") + "?" : ".");
        }
        const ex = exampleFor(op);
        return fail(ex ? msg + "\n" + ex.trim() : msg);
    }
    if (op.oneOf && !op.oneOf.some((k) => present(args[k]))) {
        const hint = tool.name === "sec_edgar_filings" ? ' If you only know the company name, call with endpoint "search" and q first.' : "";
        return fail("Missing required argument for " + target + ": provide one of " + op.oneOf.join(" or ") + "." + hint + exampleFor(op));
    }
    const all = { ...query, ...body };
    for (const p of paramsOf(op)) {
        if (all[p.name] === undefined)
            continue;
        const problem = checkParam(p, all[p.name], multi ? " for endpoint " + q(op.key) : "");
        if (problem)
            return fail("Invalid argument: " + problem);
    }
    if (strictFormats) {
        const problem = checkFormat(tool.name, op, all);
        if (problem)
            return fail("Invalid argument: " + problem);
    }
    return { query, body };
}
