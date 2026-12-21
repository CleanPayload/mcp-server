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
export const DEFAULT_ROUTE_PREFIXES = {
    domain_email_health: "",
    url_metadata_tech_stack: "/meta",
    webpage_to_markdown: "/reader",
    sec_edgar_filings: "/sec",
    ip_geolocation_threat_intel: "/ip",
    website_contact_social_extractor: "/contacts",
    sitemap_robots_seo_auditor: "/seo",
    ssl_security_headers_auditor: "/security",
    structured_data_schema_extractor: "/schema",
    feed_parser: "/feeds",
    email_validator: "/email",
    whois_rdap_lookup: "/whois",
    redirect_chain_auditor: "/links",
    pdf_to_markdown: "/pdf",
    phone_number_validator: "/phone",
};
export const USAGE_PATH = "/v1/keys/usage";
export function loadRoutePrefixes(env = process.env) {
    const prefixes = { ...DEFAULT_ROUTE_PREFIXES };
    const raw = env.CLEANPAYLOAD_ROUTE_PREFIXES;
    if (raw && raw.trim()) {
        let parsed;
        try {
            parsed = JSON.parse(raw);
        }
        catch {
            throw new Error("CLEANPAYLOAD_ROUTE_PREFIXES must be a JSON object, e.g. {\"sec_edgar_filings\":\"/sec\"}.");
        }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error("CLEANPAYLOAD_ROUTE_PREFIXES must be a JSON object.");
        }
        for (const [k, v] of Object.entries(parsed)) {
            if (!(k in prefixes))
                throw new Error(`CLEANPAYLOAD_ROUTE_PREFIXES: unknown API "${k}".`);
            if (typeof v !== "string")
                throw new Error(`CLEANPAYLOAD_ROUTE_PREFIXES: prefix for "${k}" must be a string.`);
            prefixes[k] = v.replace(/\/+$/, "");
        }
    }
    return prefixes;
}
