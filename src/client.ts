export const DEFAULT_BASE_URL = "https://api.cleanpayload.com";
export const DIRECT_API_URL = "https://cleanpayload.com/direct-api";
export const VERSION = "1.0.3";

export interface ClientConfig {
  apiKey?: string;
  baseUrl: string;
  timeoutMs: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ClientConfig {
  const baseUrl = (env.CLEANPAYLOAD_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const t = Number(env.CLEANPAYLOAD_TIMEOUT_MS);
  return {
    apiKey: env.CLEANPAYLOAD_API_KEY?.trim() || undefined,
    baseUrl,
    timeoutMs: Number.isFinite(t) && t > 0 ? t : 60_000,
  };
}

export interface ApiResult {
  ok: boolean;
  status?: number;
  text: string;
}

function errorText(message: string, extra: Record<string, unknown> = {}): string {
  return JSON.stringify({ error: message, ...extra }, null, 2);
}

function explainStatus(status: number, body: string, headers: Headers): string | null {
  switch (status) {
    case 401:
    case 403:
      return `CleanPayload rejected the API key (HTTP ${status}). Check that CLEANPAYLOAD_API_KEY is set to a valid Direct API key from ${DIRECT_API_URL}.`;
    case 402:
      return `Payment required or quota exhausted (HTTP 402). Check your remaining quota with the cleanpayload_usage tool, or upgrade your plan at ${DIRECT_API_URL}.`;
    case 429: {
      const retry = headers.get("retry-after");
      return `Rate limit or plan quota reached (HTTP 429)${retry ? `; retry after ${retry} seconds` : ""}. Check remaining quota with the cleanpayload_usage tool, or see plans at ${DIRECT_API_URL}.`;
    }
    case 404:
      return `Endpoint not found (HTTP 404). The request path may not exist on the CleanPayload API.`;
    default:
      if (status >= 500) return `CleanPayload API error (HTTP ${status}). Please retry shortly; live status: https://cleanpayload.com/status.`;
      return null;
  }
  void body;
}

export async function callApi(
  cfg: ClientConfig,
  method: "GET" | "POST",
  path: string,
  query: Record<string, unknown> = {},
  body?: Record<string, unknown>,
): Promise<ApiResult> {
  if (!cfg.apiKey) {
    return {
      ok: false,
      text: errorText(
        `CLEANPAYLOAD_API_KEY is not set. Get a Direct All-Access API key at ${DIRECT_API_URL} and add it to the MCP server's env configuration.`,
      ),
    };
  }
  const url = new URL(cfg.baseUrl + path);
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null) continue;
    url.searchParams.set(k, Array.isArray(v) ? v.join(",") : String(v));
  }
  const headers: Record<string, string> = {
    "X-API-Key": cfg.apiKey,
    Accept: "application/json",
    "User-Agent": `cleanpayload-mcp-server/${VERSION}`,
  };
  if (method === "POST") headers["Content-Type"] = "application/json";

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
    try {
      pretty = JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      /* leave non-JSON bodies as-is */
    }
    if (!res.ok) {
      const explained = explainStatus(res.status, raw, res.headers);
      const parts = [explained ?? `CleanPayload API returned HTTP ${res.status}.`];
      if (pretty.trim()) parts.push(pretty.length > 4000 ? pretty.slice(0, 4000) + "\n... (truncated)" : pretty);
      return { ok: false, status: res.status, text: parts.join("\n\n") };
    }
    return { ok: true, status: res.status, text: pretty };
  } catch (err) {
    const e = err as Error;
    const msg = e.name === "AbortError"
      ? `Request to CleanPayload timed out after ${cfg.timeoutMs} ms.`
      : `Could not reach the CleanPayload API at ${cfg.baseUrl}: ${e.message}`;
    return { ok: false, text: errorText(msg) };
  } finally {
    clearTimeout(timer);
  }
}
