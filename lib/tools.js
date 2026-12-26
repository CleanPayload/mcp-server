import { z } from "zod";
const fresh = (what = "Bypass the cache and fetch fresh data.") => ({
    name: "fresh",
    type: "boolean",
    description: what,
});
export const API_TOOLS = [
    {
        name: "domain_email_health",
        title: "Domain & Email Health",
        description: "Domain & Email Health API: an all-in-one health report for a domain that combines registration age and expiry (RDAP), DNS records and DNS provider, MX/SPF/DMARC/BIMI email authentication, and TLS certificate details into a 0-100 health score. Supports bulk checks for up to 25 domains. Use this for a combined domain overview or for email authentication (SPF, DMARC, BIMI, MX provider). Do not use for a detailed WHOIS/RDAP registration record or domain age lookup; use whois_rdap_lookup instead. Do not use for a TLS protocol and HTTP security headers audit with a letter grade; use ssl_security_headers_auditor instead. The bundled `ssl` and `dns` endpoints stay available for compatibility: use them only when you are already working within this domain health API family, and prefer ssl_security_headers_auditor when a TLS and security headers audit is the primary goal. Do not use to validate individual email addresses; use email_validator instead.",
        operations: [
            {
                key: "report",
                method: "GET",
                path: "/v1/report",
                description: "Combined domain, DNS, email and SSL health report with a 0-100 health score (default).",
                query: [
                    { name: "domain", type: "string", description: "Domain, URL or email address, e.g. stripe.com.", required: true },
                    fresh(),
                ],
            },
            {
                key: "domain",
                method: "GET",
                path: "/v1/domain",
                description: "Domain registration data (RDAP): registrar, created/updated/expiry dates, age, statuses, nameservers, DNSSEC.",
                query: [
                    { name: "domain", type: "string", description: "Domain, URL or email address.", required: true },
                    fresh(),
                ],
            },
            {
                key: "dns",
                method: "GET",
                path: "/v1/dns",
                description: "DNS records (A, AAAA, MX, NS, TXT, CAA, CNAME, SOA) and the DNS provider. Bundled sub-check of the domain health API; use it only when staying within the domain_email_health family.",
                query: [
                    { name: "domain", type: "string", description: "Domain, URL or email address.", required: true },
                    { name: "types", type: "string", description: "Comma-separated record types: A,AAAA,MX,NS,TXT,CAA,CNAME,SOA." },
                    fresh(),
                ],
            },
            {
                key: "email_auth",
                method: "GET",
                path: "/v1/email-auth",
                description: "MX records, email provider, SPF, DMARC, BIMI, disposable-domain check and an email security score.",
                query: [
                    { name: "domain", type: "string", description: "Domain, URL or email address.", required: true },
                    fresh(),
                ],
            },
            {
                key: "ssl",
                method: "GET",
                path: "/v1/ssl",
                description: "TLS certificate details: validity, issuer, expiry, SANs, TLS version and cipher. Bundled sub-check of the domain health API; when a TLS and security headers audit is the primary goal, use ssl_security_headers_auditor instead, and use this endpoint only when staying within the domain_email_health family.",
                query: [
                    { name: "host", type: "string", description: "Hostname to check, e.g. stripe.com.", required: true },
                    { name: "port", type: "integer", description: "TLS port: one of 443, 8443, 465, 993, 995. Default 443." },
                    fresh(),
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Bulk checks for up to 25 domains.",
                query: [fresh()],
                body: [
                    { name: "domains", type: "string[]", description: "1-25 domains, URLs or email addresses.", required: true },
                    {
                        name: "checks",
                        type: "string[]",
                        description: "Subset of checks to run: domain, dns, email_auth, ssl. Default: all.",
                    },
                ],
            },
        ],
    },
    {
        name: "url_metadata_tech_stack",
        title: "URL Metadata & Tech Stack",
        description: "URL Metadata & Tech Stack API: link previews (Open Graph, Twitter Cards, favicon, feeds), web technology detection (CMS, frameworks, analytics, CDN, payments), an all-in-one page analysis, and bulk inspection of up to 15 URLs. Pass the page in `url` for preview, tech, schema, redirects and analyze, or a `urls` array for bulk. Returns the API's JSON for the selected report, for example Open Graph and Twitter Card fields for a preview, detected technologies grouped by category, or the hop-by-hop redirect chain. Set `fresh` to true to bypass the cache and fetch live data. Read-only: it only fetches public pages, and each call counts toward the API key's quota and rate limit. Use this for link previews, tech stack detection, or a broad overview of a page. Do not use when the goal is structured data (JSON-LD, Schema.org, microdata); use structured_data_schema_extractor instead. Do not use when the goal is tracing redirects or checking link status codes; use redirect_chain_auditor instead. Do not use to extract a page's readable text content; use webpage_to_markdown instead. The bundled `schema` and `redirects` endpoints stay available for compatibility: use them only when you are already working within this URL metadata API family, and prefer the dedicated tool when structured data or redirect tracing is the primary goal.",
        operations: [
            {
                key: "preview",
                method: "GET",
                path: "/v1/preview",
                description: "Link preview: title, description, Open Graph, Twitter Card, favicon, feeds, social profiles (default).",
                query: [{ name: "url", type: "string", description: "Full URL to inspect (a bare domain is treated as https://).", required: true }, fresh()],
            },
            {
                key: "tech",
                method: "GET",
                path: "/v1/tech",
                description: "Detect web technologies (CMS, e-commerce, frameworks, analytics, CDN, payments...).",
                query: [{ name: "url", type: "string", description: "Full URL to inspect.", required: true }, fresh()],
            },
            {
                key: "schema",
                method: "GET",
                path: "/v1/schema",
                description: "JSON-LD / Schema.org data, headings, word count, reading time and link counts. Bundled sub-endpoint of the URL metadata API; when structured data extraction is the primary goal, use structured_data_schema_extractor instead, and use this endpoint only when staying within the url_metadata_tech_stack family.",
                query: [{ name: "url", type: "string", description: "Full URL to inspect.", required: true }, fresh()],
            },
            {
                key: "redirects",
                method: "GET",
                path: "/v1/redirects",
                description: "Trace the redirect chain hop by hop and audit security headers. Bundled sub-endpoint of the URL metadata API; when tracing redirects or checking link status codes is the primary goal, use redirect_chain_auditor instead, and use this endpoint only when staying within the url_metadata_tech_stack family.",
                query: [{ name: "url", type: "string", description: "Full URL to inspect.", required: true }, fresh()],
            },
            {
                key: "analyze",
                method: "GET",
                path: "/v1/analyze",
                description: "All-in-one report: response metadata + preview + tech + schema + redirects.",
                query: [{ name: "url", type: "string", description: "Full URL to inspect.", required: true }, fresh()],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Inspect up to 15 URLs in one request.",
                body: [
                    { name: "urls", type: "string[]", description: "1-15 URLs to inspect.", required: true },
                    {
                        name: "mode",
                        type: "enum",
                        enum: ["analyze", "preview", "tech", "redirects", "schema"],
                        description: "Which report to return for each URL. Default analyze.",
                    },
                    fresh(),
                ],
            },
        ],
    },
    {
        name: "webpage_to_markdown",
        title: "Webpage to Markdown & Article Extractor",
        description: "Webpage to Markdown & Article Extractor API: converts a web page's main content into clean, LLM-ready Markdown, extracts structured article data, splits pages into RAG-ready chunks, parses feeds, and handles bulk extraction of up to 10 URLs. Use this to read or extract the text content of an HTML page. Do not use for PDF documents; use pdf_to_markdown instead. Do not use for dedicated feed discovery or merging several feeds; use feed_parser instead. Do not use for link previews or tech stack detection; use url_metadata_tech_stack instead. The bundled `feed` endpoint stays available for compatibility: use it only when you are already working within this webpage reader API family, and prefer feed_parser when parsing, discovering, or merging feeds is the primary goal.",
        operations: [
            {
                key: "markdown",
                method: "GET",
                path: "/v1/markdown",
                description: "Convert a web page's main content to clean, LLM-ready Markdown (default).",
                query: [
                    { name: "url", type: "string", description: "Page URL to convert.", required: true },
                    { name: "include_links", type: "boolean", description: "Keep hyperlinks in the Markdown. Default true." },
                    { name: "include_images", type: "boolean", description: "Include images in the Markdown. Default false." },
                    { name: "max_chars", type: "integer", description: "Truncate Markdown to this many characters (0 = no limit). Default 0.", min: 0 },
                    fresh(),
                ],
            },
            {
                key: "article",
                method: "GET",
                path: "/v1/article",
                description: "Structured article extraction: metadata, headings, plain text and Markdown.",
                query: [{ name: "url", type: "string", description: "Page URL to extract.", required: true }, fresh()],
            },
            {
                key: "chunks",
                method: "GET",
                path: "/v1/chunks",
                description: "Split the page's clean Markdown into RAG-ready chunks.",
                query: [
                    { name: "url", type: "string", description: "Page URL to chunk.", required: true },
                    { name: "chunk_size", type: "integer", description: "Chunk size in characters (200-8000). Default 1200.", min: 200, max: 8000 },
                    { name: "overlap", type: "integer", description: "Chunk overlap in characters, at most chunk_size / 2. Default 150.", min: 0 },
                    { name: "include_links", type: "boolean", description: "Keep hyperlinks. Default true." },
                    fresh(),
                ],
            },
            {
                key: "feed",
                method: "GET",
                path: "/v1/feed",
                description: "Parse an RSS 2.0 / Atom / JSON feed (auto-discovers the feed of an HTML page). Bundled sub-endpoint of the webpage reader API; when parsing, discovering, or merging feeds is the primary goal, use feed_parser instead, and use this endpoint only when staying within the webpage_to_markdown family.",
                query: [
                    { name: "url", type: "string", description: "Feed or page URL.", required: true },
                    { name: "limit", type: "integer", description: "Maximum items to return. Default 20." },
                    fresh(),
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Extract up to 10 URLs in one request.",
                body: [
                    { name: "urls", type: "string[]", description: "1-10 URLs.", required: true },
                    { name: "mode", type: "enum", enum: ["markdown", "article", "chunks"], description: "Extraction mode for each URL. Default markdown." },
                    { name: "include_links", type: "boolean", description: "Keep hyperlinks (markdown/chunks modes). Default true." },
                    { name: "include_images", type: "boolean", description: "Include images (markdown mode). Default false." },
                    { name: "max_chars", type: "integer", description: "Truncate Markdown (markdown mode; 0 = no limit). Default 0.", min: 0 },
                    { name: "chunk_size", type: "integer", description: "Chunk size (chunks mode). Default 1200.", min: 200, max: 8000 },
                    { name: "overlap", type: "integer", description: "Chunk overlap (chunks mode). Default 150.", min: 0 },
                    fresh(),
                ],
            },
        ],
    },
    {
        name: "sec_edgar_filings",
        title: "SEC EDGAR Company & Filings",
        description: "SEC EDGAR Company & Filings API: search SEC-listed companies by ticker, name or CIK, company profiles, filing history (10-K, 10-Q, 8-K...) with direct sec.gov links, normalized XBRL financials, and recent insider filings (Forms 3, 4 and 5). Use this for US public company filings and financial data from the SEC. Do not use for website, domain, or IP lookups; use the matching CleanPayload web or domain tool instead.",
        operations: [
            {
                key: "company",
                method: "GET",
                path: "/v1/company",
                description: "Company profile by ticker or CIK (default).",
                query: [
                    { name: "ticker", type: "string", description: "Ticker symbol, e.g. AAPL. Provide ticker or cik (one of them is needed for company, filings, financials and insiders)." },
                    { name: "cik", type: "string", description: "SEC CIK number. Provide ticker or cik." },
                    fresh(),
                ],
            },
            {
                key: "search",
                method: "GET",
                path: "/v1/search",
                description: "Search SEC-listed companies by ticker, name or CIK.",
                query: [
                    { name: "q", type: "string", description: "Ticker, company name or CIK to search for.", required: true },
                    { name: "limit", type: "integer", description: "Maximum results. Default 10." },
                ],
            },
            {
                key: "filings",
                method: "GET",
                path: "/v1/filings",
                description: "Filing history with direct sec.gov links.",
                query: [
                    { name: "ticker", type: "string", description: "Ticker symbol. Provide ticker or cik." },
                    { name: "cik", type: "string", description: "SEC CIK number. Provide ticker or cik." },
                    { name: "form", type: "string", description: "Filter by form type, e.g. 10-K, 10-Q, 8-K." },
                    { name: "limit", type: "integer", description: "Maximum filings to return. Default 25." },
                    { name: "offset", type: "integer", description: "Number of filings to skip (pagination). Default 0.", min: 0 },
                    fresh(),
                ],
            },
            {
                key: "financials",
                method: "GET",
                path: "/v1/financials",
                description: "Normalized annual or quarterly XBRL financials.",
                query: [
                    { name: "ticker", type: "string", description: "Ticker symbol. Provide ticker or cik." },
                    { name: "cik", type: "string", description: "SEC CIK number. Provide ticker or cik." },
                    { name: "period", type: "enum", enum: ["annual", "quarterly"], description: "Reporting period: annual or quarterly. Default annual." },
                    { name: "years", type: "integer", description: "Number of years to return. Default 5." },
                    fresh(),
                ],
            },
            {
                key: "insiders",
                method: "GET",
                path: "/v1/insiders",
                description: "Recent insider filings (Forms 3, 4 and 5).",
                query: [
                    { name: "ticker", type: "string", description: "Ticker symbol. Provide ticker or cik." },
                    { name: "cik", type: "string", description: "SEC CIK number. Provide ticker or cik." },
                    { name: "limit", type: "integer", description: "Maximum filings to return. Default 20." },
                    { name: "form", type: "string", description: "Filter by form: 3, 4 or 5." },
                    fresh(),
                ],
            },
        ],
    },
    {
        name: "ip_geolocation_threat_intel",
        title: "IP Geolocation & Threat Intel",
        description: "IP Geolocation & Threat Intel API: full IP intelligence (geolocation, ASN/BGP, reverse DNS, security signals), fast fraud/abuse screening (datacenter, hosting, cloud, Tor exit, risk score), ASN details, and bulk checks of up to 25 IPv4/IPv6 addresses. Use this for IP addresses and ASN numbers only. Do not use for domain registration lookups; use whois_rdap_lookup instead. Do not use for a domain's DNS, email, or SSL health; use domain_email_health instead.",
        operations: [
            {
                key: "lookup",
                method: "GET",
                path: "/v1/lookup",
                description: "Full IP intelligence: geolocation, ASN/BGP, reverse DNS and security signals (default).",
                query: [{ name: "ip", type: "string", description: "IPv4 or IPv6 address, e.g. 8.8.8.8. Needed for lookup and security." }, fresh()],
            },
            {
                key: "security",
                method: "GET",
                path: "/v1/security",
                description: "Fast fraud/abuse screening: datacenter, hosting, cloud, Tor exit and risk score.",
                query: [{ name: "ip", type: "string", description: "IPv4 or IPv6 address." }, fresh()],
            },
            {
                key: "asn",
                method: "GET",
                path: "/v1/asn",
                description: "ASN & BGP prefix details for an IP, or ASN information by ASN number.",
                query: [
                    { name: "ip", type: "string", description: "IPv4 or IPv6 address. Provide ip or asn." },
                    { name: "asn", type: "string", description: "ASN number, e.g. AS15169 or 15169. Provide ip or asn." },
                    fresh(),
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Bulk check up to 25 IPs in parallel.",
                body: [
                    { name: "ips", type: "string[]", description: "1-25 IPv4/IPv6 addresses.", required: true },
                    { name: "mode", type: "enum", enum: ["lookup", "security", "asn"], description: "Result per IP: lookup (full), security or asn. Default lookup." },
                    fresh(),
                ],
            },
        ],
    },
    {
        name: "website_contact_social_extractor",
        title: "Website Contact & Social Extractor",
        description: "Website Contact & Social Extractor API: extracts emails, phone numbers, social profiles, feeds and contact pages from a website, with bulk extraction for up to 10 websites. Use this to find contact details published on a website. Do not use to validate a specific email address; use email_validator instead. Do not use to validate or look up a specific phone number; use phone_number_validator instead. Do not use to parse the contents of a feed; use feed_parser instead.",
        operations: [
            {
                key: "extract",
                method: "GET",
                path: "/extract",
                description: "Extract emails, phones, social profiles, feeds and contact pages from a website (default).",
                query: [
                    { name: "url", type: "string", description: "Website URL or bare domain, e.g. https://stripe.com.", required: true },
                    { name: "crawl_pages", type: "boolean", description: "Also fetch up to 2 discovered contact/about/team pages on the same site. Default true." },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/extract/bulk",
                description: "Extract contact details for up to 10 websites.",
                body: [
                    { name: "urls", type: "string[]", description: "1-10 website URLs.", required: true },
                    { name: "crawl_pages", type: "boolean", description: "Also fetch up to 2 discovered contact/about/team pages per site. Default true." },
                ],
            },
        ],
    },
    {
        name: "sitemap_robots_seo_auditor",
        title: "Sitemap, Robots.txt & SEO Auditor",
        description: "Sitemap, Robots.txt & SEO Auditor API: full SEO audit (robots.txt and AI-crawler rules, sitemaps, on-page signals), XML sitemap parsing to JSON, and internal/external link extraction with broken-link checks. Every endpoint needs the target in `url` (a website, sitemap or page URL). Returns the API's JSON: the audit includes robots.txt and AI-crawler rules, discovered sitemaps, on-page SEO signals; `sitemap` returns the parsed sitemap URLs, up to max_urls (default 100); `links` returns the page's internal and external links with status checks for up to check_limit links (default 20). Read-only: it only fetches public pages, and each call counts toward the API key's quota and rate limit. Use this for robots.txt, sitemaps, and on-page SEO checks. Do not use to trace a URL's redirect chain or tracking parameters; use redirect_chain_auditor instead. Do not use for structured data or Schema.org markup; use structured_data_schema_extractor instead.",
        operations: [
            {
                key: "audit",
                method: "GET",
                path: "/audit",
                description: "Full SEO audit: robots.txt + AI crawler rules, sitemaps and on-page signals (default).",
                query: [{ name: "url", type: "string", description: "Website URL, e.g. https://stripe.com.", required: true }],
            },
            {
                key: "sitemap",
                method: "GET",
                path: "/sitemap",
                description: "Parse an XML sitemap or sitemap index into JSON.",
                query: [
                    { name: "url", type: "string", description: "Website or sitemap URL.", required: true },
                    { name: "max_urls", type: "integer", description: "Maximum sitemap URLs to return. Default 100." },
                ],
            },
            {
                key: "links",
                method: "GET",
                path: "/links",
                description: "Extract internal/external links and check for broken links.",
                query: [
                    { name: "url", type: "string", description: "Page URL.", required: true },
                    { name: "check_limit", type: "integer", description: "Maximum links to check. Default 20." },
                ],
            },
        ],
    },
    {
        name: "ssl_security_headers_auditor",
        title: "SSL/TLS Certificate & Security Headers Auditor",
        description: "SSL/TLS Certificate & Security Headers Auditor API: audits the TLS certificate, protocol support and HTTP security headers of a domain, summarized as a 0-100 score and letter grade, with bulk audits of up to 10 domains. Use this for a dedicated TLS and security headers audit. Do not use for a combined domain health report that also covers DNS and email authentication; use domain_email_health instead. Do not use for domain registration data; use whois_rdap_lookup instead.",
        operations: [
            {
                key: "audit",
                method: "GET",
                path: "/audit",
                description: "TLS certificate, protocol and security headers audit with score and grade (default).",
                query: [{ name: "domain", type: "string", description: "Domain or URL, e.g. stripe.com.", required: true }],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/audit/bulk",
                description: "Audit up to 10 domains.",
                body: [{ name: "domains", type: "string[]", description: "1-10 domains or URLs.", required: true }],
            },
        ],
    },
    {
        name: "structured_data_schema_extractor",
        title: "Structured Data & Schema.org Extractor",
        description: "Structured Data & Schema.org Extractor API: extracts JSON-LD, OpenGraph, Twitter Cards and microdata from a page, with bulk extraction from up to 10 URLs. Use this when the goal is the page's structured data and Schema.org markup. Do not use for link previews, tech stack detection, or an all-in-one page overview; use url_metadata_tech_stack instead. Do not use to extract the page's readable text content; use webpage_to_markdown instead.",
        operations: [
            {
                key: "extract",
                method: "GET",
                path: "/extract",
                description: "Extract JSON-LD, OpenGraph, Twitter Cards and microdata from a page (default).",
                query: [{ name: "url", type: "string", description: "Page URL, e.g. https://www.apple.com/iphone/.", required: true }],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/extract/bulk",
                description: "Extract structured data from up to 10 URLs.",
                body: [{ name: "urls", type: "string[]", description: "1-10 page URLs.", required: true }],
            },
        ],
    },
    {
        name: "feed_parser",
        title: "RSS, Atom, Podcast & News Feed Parser",
        description: "RSS, Atom, Podcast & News Feed Parser API: parses RSS, Atom, JSON Feed and podcast feeds into normalized JSON, discovers feeds on a website, and merges up to 10 feeds (deduplicated, newest first). Use this to parse, discover, or merge feeds. Do not use to convert an HTML article or page into Markdown; use webpage_to_markdown instead. Do not use to list sitemaps; use sitemap_robots_seo_auditor instead.",
        operations: [
            {
                key: "parse",
                method: "GET",
                path: "/parse",
                description: "Parse an RSS, Atom, JSON Feed or podcast feed into normalized JSON (default).",
                query: [
                    { name: "url", type: "string", description: "Feed URL, e.g. https://hnrss.org/frontpage.", required: true },
                    { name: "limit", type: "integer", description: "Maximum items to return (1-200). Default 20.", min: 1, max: 200 },
                    { name: "q", type: "string", description: "Optional keyword filter; all words must appear in title, summary, author or categories." },
                ],
            },
            {
                key: "discover",
                method: "GET",
                path: "/discover",
                description: "Discover RSS/Atom/JSON feeds for a website.",
                query: [
                    { name: "url", type: "string", description: "Website or page URL.", required: true },
                    { name: "probe", type: "boolean", description: "Also probe common feed paths such as /feed, /rss.xml and /atom.xml. Default true." },
                ],
            },
            {
                key: "aggregate",
                method: "POST",
                path: "/aggregate",
                description: "Merge up to 10 feeds, deduplicated and sorted newest first.",
                body: [
                    { name: "urls", type: "string[]", description: "1-10 feed URLs.", required: true },
                    { name: "limit", type: "integer", description: "Maximum merged items to return (1-500). Default 50.", min: 1, max: 500 },
                    { name: "q", type: "string", description: "Optional keyword filter." },
                ],
            },
        ],
    },
    {
        name: "email_validator",
        title: "Email Validator & Disposable Domain Checker",
        description: "Email Validator & Disposable Domain Checker API: validates an email address (syntax, disposable domains, typo suggestions, role/free flags, live MX lookup, 0-100 score), with bulk validation of up to 50 addresses. Use this to check whether specific email addresses are valid. Do not use to audit a domain's SPF, DMARC, or BIMI email authentication; use domain_email_health instead. Do not use to find email addresses published on a website; use website_contact_social_extractor instead.",
        operations: [
            {
                key: "validate",
                method: "GET",
                path: "/v1/validate",
                description: "Validate one email address (default).",
                query: [
                    { name: "email", type: "string", description: "Email address (plain, or 'Name <user@example.com>' / mailto: form).", required: true },
                    { name: "check_dns", type: "boolean", description: "Perform a live DNS MX lookup. Default true." },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Validate up to 50 email addresses.",
                body: [
                    { name: "emails", type: "string[]", description: "1-50 email addresses.", required: true },
                    { name: "check_dns", type: "boolean", description: "Perform live DNS MX lookups. Default true." },
                ],
            },
        ],
    },
    {
        name: "whois_rdap_lookup",
        title: "WHOIS, RDAP & Domain Age Lookup",
        description: "WHOIS, RDAP & Domain Age Lookup API: full WHOIS/RDAP registration record (registrar, dates, statuses, nameservers, DNSSEC) and a lightweight domain age and expiry summary. Use this for detailed domain registration data or domain age. Do not use for DNS records, email authentication, or a combined domain health score; use domain_email_health instead. Do not use for TLS certificate or security header audits; use ssl_security_headers_auditor instead.",
        operations: [
            {
                key: "lookup",
                method: "GET",
                path: "/v1/lookup",
                description: "Full WHOIS / RDAP registration record (default).",
                query: [
                    { name: "domain", type: "string", description: "Domain name, URL, subdomain or email address, e.g. stripe.com.", required: true },
                    fresh("Bypass the 1-hour cache and fetch fresh data."),
                ],
            },
            {
                key: "age",
                method: "GET",
                path: "/v1/age",
                description: "Lightweight domain age and expiry summary.",
                query: [
                    { name: "domain", type: "string", description: "Domain name, URL, subdomain or email address.", required: true },
                    fresh("Bypass the 1-hour cache and fetch fresh data."),
                ],
            },
        ],
    },
    {
        name: "redirect_chain_auditor",
        title: "URL Redirect Chain & Link Auditor",
        description: "URL Redirect Chain & Link Auditor API: traces the redirect chain and tracking parameters of a URL, and extracts links from a page to check their status codes. Use this when the goal is tracing redirects, inspecting tracking parameters, or checking link status codes. Do not use for link previews, tech stack detection, or an all-in-one page overview; use url_metadata_tech_stack instead. Do not use for robots.txt, sitemaps, or an SEO audit; use sitemap_robots_seo_auditor instead.",
        operations: [
            {
                key: "trace",
                method: "GET",
                path: "/v1/trace",
                description: "Trace the redirect chain and tracking parameters of a URL (default).",
                query: [
                    { name: "url", type: "string", description: "URL to trace, e.g. http://github.com.", required: true },
                    { name: "follow_meta_refresh", type: "boolean", description: "Also follow HTML meta-refresh redirects. Default false." },
                ],
            },
            {
                key: "audit",
                method: "GET",
                path: "/v1/audit",
                description: "Extract links from a page and check their status codes.",
                query: [
                    { name: "url", type: "string", description: "Page URL whose links should be checked.", required: true },
                    { name: "max_links", type: "integer", description: "Maximum links to check. Default 20." },
                    { name: "include_external", type: "boolean", description: "Include external links. Default true." },
                    { name: "check_assets", type: "boolean", description: "Also check linked assets (scripts, stylesheets, images). Default false." },
                ],
            },
        ],
    },
    {
        name: "pdf_to_markdown",
        title: "PDF to Markdown & Text Extractor",
        description: "PDF to Markdown & Text Extractor API: extracts text and Markdown from a public http/https PDF URL, with per-page text, page counts and document metadata. Returns Markdown plus per-page text by default and extracts up to 20 pages unless max_pages is set; pass an optional password for encrypted PDFs. Use this for PDF documents only. Do not use for HTML web pages; use webpage_to_markdown instead.",
        operations: [
            {
                key: "extract",
                method: "GET",
                path: "/v1/extract",
                description: "Extract text and Markdown from a remote PDF (default).",
                query: [
                    { name: "url", type: "string", description: "Public http/https URL of the PDF.", required: true },
                    { name: "max_pages", type: "integer", description: "Maximum pages to extract (1-200). Default 20.", min: 1, max: 200 },
                    { name: "include_pages", type: "boolean", description: "Include the per-page breakdown. Default true." },
                    { name: "markdown", type: "boolean", description: "Include Markdown output. Default true." },
                    { name: "password", type: "string", description: "Password for encrypted PDFs." },
                ],
            },
        ],
    },
    {
        name: "phone_number_validator",
        title: "Phone Number Validator & Carrier Lookup",
        description: "Phone Number Validator & Carrier Lookup API: validates, formats and looks up phone numbers (line type, location, carrier, time zones), lists supported ISO region codes, and validates up to 50 numbers in bulk. Use this to validate or look up specific phone numbers. Do not use to find phone numbers published on a website; use website_contact_social_extractor instead.",
        operations: [
            {
                key: "validate",
                method: "GET",
                path: "/v1/validate",
                description: "Validate, format and look up a phone number (default).",
                query: [
                    { name: "phone", type: "string", description: "Phone number, e.g. +14155552671.", required: true },
                    { name: "region", type: "string", description: "Default ISO region for numbers without a + country code. Default US." },
                    { name: "lang", type: "string", description: "Language for location and carrier names. Default en." },
                ],
            },
            {
                key: "regions",
                method: "GET",
                path: "/v1/regions",
                description: "List supported ISO region codes.",
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Validate up to 50 phone numbers.",
                body: [
                    { name: "numbers", type: "string[]", description: "1-50 phone numbers.", required: true },
                    { name: "default_region", type: "string", description: "Default region for numbers without a + country code. Default US." },
                    { name: "lang", type: "string", description: "Language for location and carrier names. Default en." },
                ],
            },
        ],
    },
];
function paramSchema(p, required = false) {
    let s;
    switch (p.type) {
        case "string":
            s = z.string();
            break;
        case "boolean":
            s = z.boolean();
            break;
        case "integer": {
            let n = z.number().int();
            if (p.min !== undefined)
                n = n.min(p.min);
            if (p.max !== undefined)
                n = n.max(p.max);
            s = n;
            break;
        }
        case "string[]":
            s = z.array(z.string());
            break;
        case "enum":
            s = z.enum((p.enum ?? []));
            break;
    }
    const described = s.describe(p.description);
    return required ? described : described.optional();
}
/** Parameters that every endpoint of the tool needs, so they can be declared required in the schema. */
export function alwaysRequiredParams(tool) {
    const required = new Set();
    const first = tool.operations[0];
    for (const p of [...(first.query ?? []), ...(first.body ?? [])]) {
        if (p.required !== true)
            continue;
        const everywhere = tool.operations.every((op) => [...(op.query ?? []), ...(op.body ?? [])].some((q) => q.name === p.name && q.required === true));
        if (everywhere)
            required.add(p.name);
    }
    return required;
}
/** Explain, per endpoint, when a parameter that is not always required is needed. */
function requirementNote(tool, name) {
    if (tool.operations.length < 2)
        return "";
    const needed = [];
    const notNeeded = [];
    for (const op of tool.operations) {
        const p = [...(op.query ?? []), ...(op.body ?? [])].find((q) => q.name === name);
        if (p?.required === true)
            needed.push(op.key);
        else
            notNeeded.push(op.key);
    }
    if (!needed.length || !notNeeded.length)
        return "";
    const q = (k) => '"' + k + '"';
    if (needed.length === 1)
        return " Required when endpoint is " + q(needed[0]) + ".";
    if (notNeeded.length === 1)
        return " Required unless endpoint is " + q(notNeeded[0]) + ".";
    return " Required when endpoint is " + needed.map(q).join(", ") + ".";
}
/** Build the zod input shape for a tool: an \`endpoint\` selector plus the union of all operation parameters. */
export function buildInputShape(tool, prefix = "") {
    const shape = {};
    if (tool.operations.length > 1) {
        const keys = tool.operations.map((o) => o.key);
        // Paths include the route prefix so they match the paths documented elsewhere.
        const lines = tool.operations.map((o) => '"' + o.key + '" = ' + o.method + " " + prefix + o.path + ": " + o.description);
        shape.endpoint = z
            .enum(keys)
            .optional()
            .describe('Which endpoint to call. Default "' + tool.operations[0].key + '". Options: ' + lines.join(" | "));
    }
    const seen = new Map();
    for (const op of tool.operations) {
        for (const p of [...(op.query ?? []), ...(op.body ?? [])]) {
            const prev = seen.get(p.name);
            if (prev && prev.type !== p.type) {
                throw new Error('Parameter "' + p.name + '" of ' + tool.name + " has conflicting types.");
            }
            if (!prev)
                seen.set(p.name, p);
        }
    }
    // A parameter is declared required when every endpoint of the tool requires it (this includes
    // single-endpoint tools). Otherwise it stays optional here and is checked at call time against
    // the selected endpoint, with the per-endpoint requirement spelled out in its description.
    const always = alwaysRequiredParams(tool);
    for (const [name, p] of seen) {
        const isRequired = always.has(name);
        const note = isRequired ? "" : requirementNote(tool, name);
        shape[name] = paramSchema(note ? { ...p, description: p.description.trimEnd() + note } : p, isRequired);
    }
    return shape;
}
export function describeTool(tool, _prefix) {
    // Multi-endpoint tools list their endpoint keys once, without repeating the method/path mapping
    // that the `endpoint` enum in the input schema already documents.
    if (tool.operations.length === 1)
        return tool.description;
    const keys = tool.operations
        .map((o, i) => (i === 0 ? '"' + o.key + '" (default)' : '"' + o.key + '"'))
        .join(", ");
    return tool.description + ' Endpoints (set the "endpoint" argument): ' + keys + ".";
}
