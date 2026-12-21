/**
 * Route table for the CleanPayload Direct API (https://api.cleanpayload.com).
 *
 * Each CleanPayload API is mounted under its own path prefix on the shared
 * api.cleanpayload.com host. The prefixes below mirror the path prefixes the
 * CleanPayload origin already uses for these services, so a gateway that
 * forwards paths unchanged reaches every endpoint.
 *
 * If the gateway uses different prefixes, change them here only (or override
 * them at runtime with CLEANPAYLOAD_ROUTE_PREFIXES, a JSON object such as
 * {"sec_edgar_filings":"/edgar"}).
 */
export declare const DEFAULT_ROUTE_PREFIXES: Record<string, string>;
export declare const USAGE_PATH = "/v1/keys/usage";
export declare function loadRoutePrefixes(env?: NodeJS.ProcessEnv): Record<string, string>;
