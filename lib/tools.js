import { z } from "zod";
export const API_TOOLS = [
    {
        name: "domain_email_health",
        title: "Domain & Email Health",
        description: "Check a domain's overall health, look up its DNS records, or audit its email authentication (SPF, DMARC, BIMI, MX). Use this to debug email deliverability, find who hosts a domain's DNS or email, list DNS records, or vet a domain in one call. Returns, by default, a combined report with a 0-100 health_score, highlights (has_mx, has_spf, has_dmarc, has_valid_ssl, expiring_soon) and sections for registration, DNS, email authentication and SSL. Use whois_rdap_lookup instead for only a registration record or domain age, ssl_security_headers_auditor for a graded TLS and security headers audit, and email_validator to check one email address. Read-only lookups of public data; a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "report",
                method: "GET",
                path: "/v1/report",
                description: "Combined report: health_score plus registration, DNS, email authentication and SSL sections (default).",
                example: { domain: "stripe.com" },
                query: [
                    { name: "domain", type: "string", description: "Domain to check, e.g. stripe.com. A URL or an email address also works; its domain is used.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "domain",
                method: "GET",
                path: "/v1/domain",
                description: "Basic registration data (registrar, dates, statuses, nameservers). Prefer whois_rdap_lookup for a dedicated lookup.",
                query: [
                    { name: "domain", type: "string", description: "Domain to check, e.g. stripe.com. A URL or an email address also works; its domain is used.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "dns",
                method: "GET",
                path: "/v1/dns",
                description: "DNS lookup: records by type (A, AAAA, MX, NS, TXT, CAA, CNAME, SOA), nameservers and dns_provider.",
                query: [
                    { name: "domain", type: "string", description: "Domain to check, e.g. stripe.com. A URL or an email address also works; its domain is used.", required: true },
                    { name: "types", type: "string", description: "Comma-separated DNS record types to return, from A, AAAA, MX, NS, TXT, CAA, CNAME, SOA. Example: \"MX,TXT\". Omit to get all types except SOA." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "email_auth",
                method: "GET",
                path: "/v1/email-auth",
                description: "Email deliverability check: MX records, email_provider, parsed SPF, DMARC and BIMI, disposable flag, email_security_score and issues.",
                query: [
                    { name: "domain", type: "string", description: "Domain to check, e.g. stripe.com. A URL or an email address also works; its domain is used.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "ssl",
                method: "GET",
                path: "/v1/ssl",
                description: "Quick TLS certificate check (issuer, expiry, SANs). Use ssl_security_headers_auditor instead for a full graded audit; use this for mail ports such as 465 or 993.",
                query: [
                    { name: "host", type: "string", description: "Hostname whose TLS certificate to check, e.g. stripe.com.", required: true },
                    { name: "port", type: "integer", description: "TLS port as an integer. Allowed values: 443, 8443, 465, 993, 995. Default 443.", allowed: [443, 8443, 465, 993, 995] },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Run the health checks on up to 25 domains in one round trip. Uses one request from the API quota per domain.",
                query: [
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
                body: [
                    { name: "domains", type: "string[]", description: "Array of 1-25 domains, URLs or email addresses, e.g. [\"stripe.com\", \"github.com\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 25 },
                    { name: "checks", type: "string[]", description: "Subset of checks to run on each domain. Allowed values: domain, dns, email_auth, ssl. Example: [\"dns\", \"email_auth\"]. Omit for all four.", allowed: ["domain", "dns", "email_auth", "ssl"] },
                ],
            },
        ],
    },
    {
        name: "url_metadata_tech_stack",
        title: "URL Metadata & Tech Stack",
        description: "Get a link preview for a web page or detect the technologies a website is built with (CMS, e-commerce platform, frameworks, analytics, CDN, payments). Use this to unfurl a URL, identify a site's tech stack, or get a broad overview of a page. Returns, for \"preview\", the title, description, canonical URL, image, favicon and Open Graph and Twitter Card tags; for \"tech\", detected technologies with category, confidence and evidence. Set endpoint to \"tech\" when the question is what a site is built with, because the default is \"preview\". Use structured_data_schema_extractor instead for JSON-LD or Schema.org markup, redirect_chain_auditor to trace redirects, and webpage_to_markdown to read the page text. Read-only fetches of public pages; a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "preview",
                method: "GET",
                path: "/v1/preview",
                description: "Link preview: title, description, image, favicon, Open Graph, Twitter Card, feeds and social profiles (default).",
                example: { url: "https://stripe.com" },
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://stripe.com. A bare domain like stripe.com is treated as https://.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "tech",
                method: "GET",
                path: "/v1/tech",
                description: "What the site is built with: technologies with category, confidence and evidence, also grouped by category.",
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://stripe.com. A bare domain like stripe.com is treated as https://.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "schema",
                method: "GET",
                path: "/v1/schema",
                description: "Page stats (headings, word count, link counts) with JSON-LD. Use structured_data_schema_extractor instead when markup is the goal.",
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://stripe.com. A bare domain like stripe.com is treated as https://.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "redirects",
                method: "GET",
                path: "/v1/redirects",
                description: "Basic redirect hops and security headers. Use redirect_chain_auditor instead to trace redirects.",
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://stripe.com. A bare domain like stripe.com is treated as https://.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "analyze",
                method: "GET",
                path: "/v1/analyze",
                description: "Everything in one report: HTTP response details plus preview, tech, schema and redirects.",
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://stripe.com. A bare domain like stripe.com is treated as https://.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Inspect up to 15 URLs in one round trip. Uses one request from the API quota per URL.",
                body: [
                    { name: "urls", type: "string[]", description: "Array of 1-15 public URLs, e.g. [\"https://stripe.com\", \"https://github.com\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 15 },
                    { name: "mode", type: "enum", enum: ["analyze", "preview", "tech", "redirects", "schema"], description: "Report to return for each URL: \"analyze\", \"preview\", \"tech\", \"redirects\" or \"schema\". Default \"analyze\"." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
        ],
    },
    {
        name: "webpage_to_markdown",
        title: "Webpage to Markdown & Article Extractor",
        description: "Read the main content of an HTML web page and convert it to clean Markdown. Use this to read, summarize or quote an article or docs page, get an article's author and date, or split a page into chunks for RAG and embeddings. Returns, by default, the content in the markdown field with title, author, published_date, word_count, estimated_tokens and a truncated flag. Set max_chars to keep long pages short. Only public pages that load over plain HTTP work; pages that need a login or JavaScript rendering may return little content. Use pdf_to_markdown instead for PDF files, feed_parser for RSS or Atom feeds, and url_metadata_tech_stack for metadata or link previews. Read-only fetches of public pages; a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "markdown",
                method: "GET",
                path: "/v1/markdown",
                description: "Clean Markdown of the main content with title, author, date and word count (default).",
                example: { url: "https://en.wikipedia.org/wiki/Markdown" },
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://en.wikipedia.org/wiki/Markdown. A bare domain is treated as https://.", required: true },
                    { name: "include_links", type: "boolean", description: "Keep hyperlinks as Markdown links. Set false for link text only. Default true." },
                    { name: "include_images", type: "boolean", description: "Include images as Markdown image tags. Default false." },
                    { name: "max_chars", type: "integer", description: "Cut the Markdown to at most this many characters (0-500000), e.g. 8000. Default 0 means no limit.", min: 0, max: 500000 },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "article",
                method: "GET",
                path: "/v1/article",
                description: "Structured article: metadata, headings, plain text and Markdown.",
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://en.wikipedia.org/wiki/Markdown. A bare domain is treated as https://.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "chunks",
                method: "GET",
                path: "/v1/chunks",
                description: "Markdown split into chunks for RAG, each with its heading and token estimate.",
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://en.wikipedia.org/wiki/Markdown. A bare domain is treated as https://.", required: true },
                    { name: "chunk_size", type: "integer", description: "Target chunk size in characters (200-8000), e.g. 1000. Default 1200.", min: 200, max: 8000 },
                    { name: "overlap", type: "integer", description: "Characters repeated from the previous chunk. Must be from 0 to half of chunk_size (round down), e.g. 100 for chunk_size 1000. Default 150, so lower it when chunk_size is below 300.", min: 0 },
                    { name: "include_links", type: "boolean", description: "Keep hyperlinks as Markdown links. Set false for link text only. Default true." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "feed",
                method: "GET",
                path: "/v1/feed",
                description: "Basic feed items, auto-discovering a page's feed. Use feed_parser instead to parse, find or merge feeds.",
                query: [
                    { name: "url", type: "string", description: "Public web page URL, e.g. https://en.wikipedia.org/wiki/Markdown. A bare domain is treated as https://.", required: true },
                    { name: "limit", type: "integer", description: "Maximum feed items to return (1-100), e.g. 5. Default 20.", min: 1, max: 100 },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Extract up to 10 URLs in one round trip. Uses one request from the API quota per URL.",
                body: [
                    { name: "urls", type: "string[]", description: "Array of 1-10 public page URLs, e.g. [\"https://example.com\", \"https://en.wikipedia.org/wiki/Markdown\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 10 },
                    { name: "mode", type: "enum", enum: ["markdown", "article", "chunks"], description: "What to extract from each URL: \"markdown\", \"article\" or \"chunks\". Default \"markdown\"." },
                    { name: "include_links", type: "boolean", description: "Keep hyperlinks as Markdown links. Set false for link text only. Default true." },
                    { name: "include_images", type: "boolean", description: "Include images as Markdown image tags. Default false." },
                    { name: "max_chars", type: "integer", description: "Cut the Markdown to at most this many characters (0-500000), e.g. 8000. Default 0 means no limit.", min: 0, max: 500000 },
                    { name: "chunk_size", type: "integer", description: "Target chunk size in characters (200-8000), e.g. 1000. Default 1200.", min: 200, max: 8000 },
                    { name: "overlap", type: "integer", description: "Characters repeated from the previous chunk. Must be from 0 to half of chunk_size (round down), e.g. 100 for chunk_size 1000. Default 150, so lower it when chunk_size is below 300.", min: 0 },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
        ],
    },
    {
        name: "sec_edgar_filings",
        title: "SEC EDGAR Company & Filings",
        description: "Look up US public companies in SEC EDGAR: company profiles, filings (10-K, 10-Q, 8-K, S-1, DEF 14A), financial statements and insider trading filings. Use this to research a listed company, find its filings, or pull reported financials. It does not provide stock prices. Returns, by default, a company profile (CIK, tickers, exchanges, industry, fiscal year end, addresses). Identify the company with ticker or cik. If you only know the company name, first call with endpoint \"search\" and q. Set endpoint to \"filings\", \"financials\" or \"insiders\" for those datasets. Read-only data from the SEC; each call uses one request from the API quota.",
        merged: { limit: "Maximum number of results, e.g. 5. Allowed range and default depend on endpoint: \"search\" 1-50 (default 10), \"filings\" 1-100 (default 25), \"insiders\" 1-100 (default 20)." },
        operations: [
            {
                key: "company",
                method: "GET",
                path: "/v1/company",
                description: "Company profile: CIK, tickers, exchanges, industry, fiscal year end and addresses (default).",
                example: { ticker: "AAPL" },
                oneOf: ["ticker", "cik"],
                query: [
                    { name: "ticker", type: "string", description: "Stock ticker symbol, e.g. AAPL or BRK-B (1-20 characters, case-insensitive). Not a company name. Provide ticker or cik for every endpoint except \"search\"; ticker wins if both are given." },
                    { name: "cik", type: "string", description: "SEC CIK number as a string, with or without leading zeros, e.g. \"320193\" or \"0000320193\". Alternative to ticker." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "search",
                method: "GET",
                path: "/v1/search",
                description: "Find companies by name, ticker or CIK; use this to turn a company name into a ticker.",
                query: [
                    { name: "q", type: "string", description: "Company name, ticker or CIK to search for (up to 100 characters), e.g. apple.", required: true, max: 100 },
                    { name: "limit", type: "integer", description: "Maximum results: company matches for search (range 1-50, default 10).", min: 1, max: 50 },
                ],
            },
            {
                key: "filings",
                method: "GET",
                path: "/v1/filings",
                description: "Filing history with direct sec.gov document links, optionally filtered by form.",
                oneOf: ["ticker", "cik"],
                query: [
                    { name: "ticker", type: "string", description: "Stock ticker symbol, e.g. AAPL or BRK-B (1-20 characters, case-insensitive). Not a company name. Provide ticker or cik for every endpoint except \"search\"; ticker wins if both are given." },
                    { name: "cik", type: "string", description: "SEC CIK number as a string, with or without leading zeros, e.g. \"320193\" or \"0000320193\". Alternative to ticker." },
                    { name: "form", type: "string", description: "Optional SEC form filter. For \"filings\", e.g. \"10-K\" or comma-separated \"10-K,10-Q\". For \"insiders\", a subset of 3, 4 and 5, e.g. \"4\". Omit for all forms." },
                    { name: "limit", type: "integer", description: "Maximum results: filings (range 1-100, default 25).", min: 1, max: 100 },
                    { name: "offset", type: "integer", description: "Number of matching filings to skip for pagination (0-5000), e.g. 25. Default 0.", min: 0, max: 5000 },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "financials",
                method: "GET",
                path: "/v1/financials",
                description: "Normalized annual or quarterly financials such as revenue, net income, EPS, assets, liabilities, cash, debt and operating cash flow, newest first.",
                oneOf: ["ticker", "cik"],
                query: [
                    { name: "ticker", type: "string", description: "Stock ticker symbol, e.g. AAPL or BRK-B (1-20 characters, case-insensitive). Not a company name. Provide ticker or cik for every endpoint except \"search\"; ticker wins if both are given." },
                    { name: "cik", type: "string", description: "SEC CIK number as a string, with or without leading zeros, e.g. \"320193\" or \"0000320193\". Alternative to ticker." },
                    { name: "period", type: "enum", enum: ["annual", "quarterly"], description: "Reporting period: \"annual\" (fiscal years) or \"quarterly\" (fiscal quarters). Default \"annual\"." },
                    { name: "years", type: "integer", description: "Years of history (1-10), e.g. 3. Quarterly results include up to 4 quarters per year. Default 5.", min: 1, max: 10 },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "insiders",
                method: "GET",
                path: "/v1/insiders",
                description: "Recent insider trading filings (Forms 3, 4 and 5).",
                oneOf: ["ticker", "cik"],
                query: [
                    { name: "ticker", type: "string", description: "Stock ticker symbol, e.g. AAPL or BRK-B (1-20 characters, case-insensitive). Not a company name. Provide ticker or cik for every endpoint except \"search\"; ticker wins if both are given." },
                    { name: "cik", type: "string", description: "SEC CIK number as a string, with or without leading zeros, e.g. \"320193\" or \"0000320193\". Alternative to ticker." },
                    { name: "limit", type: "integer", description: "Maximum results: filings (range 1-100, default 20).", min: 1, max: 100 },
                    { name: "form", type: "string", description: "Optional SEC form filter. For \"filings\", e.g. \"10-K\" or comma-separated \"10-K,10-Q\". For \"insiders\", a subset of 3, 4 and 5, e.g. \"4\". Omit for all forms." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
        ],
    },
    {
        name: "ip_geolocation_threat_intel",
        title: "IP Geolocation & Threat Intel",
        description: "Look up an IPv4 or IPv6 address or an ASN: location, network owner, and whether the IP looks risky. Use this to geolocate an IP, identify its provider, or screen signup or log traffic for datacenter, hosting and Tor exit addresses. Returns, by default, geolocation (country, region, city, coordinates, timezone), ASN and BGP prefix, reverse DNS and security signals. \"security\" returns a 0-100 risk score with a risk level and signals. Always pass ip unless you want the address of the machine running this server. To look up a domain, first get its A record with domain_email_health (endpoint \"dns\"). Read-only lookups; a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "lookup",
                method: "GET",
                path: "/v1/lookup",
                description: "Full profile: geolocation, ASN and BGP prefix, reverse DNS and security signals (default).",
                example: { ip: "8.8.8.8" },
                query: [
                    { name: "ip", type: "string", description: "IPv4 or IPv6 address without a port or URL, e.g. 8.8.8.8 or 2606:4700:4700::1111. If omitted, the API uses the caller's own public IP. For \"asn\", provide ip or asn." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "security",
                method: "GET",
                path: "/v1/security",
                description: "Faster fraud screening: cloud, datacenter, hosting and Tor exit flags with a 0-100 risk score.",
                query: [
                    { name: "ip", type: "string", description: "IPv4 or IPv6 address without a port or URL, e.g. 8.8.8.8 or 2606:4700:4700::1111. If omitted, the API uses the caller's own public IP. For \"asn\", provide ip or asn." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "asn",
                method: "GET",
                path: "/v1/asn",
                description: "Network owner details for an IP, or information about an ASN given in asn.",
                query: [
                    { name: "ip", type: "string", description: "IPv4 or IPv6 address without a port or URL, e.g. 8.8.8.8 or 2606:4700:4700::1111. If omitted, the API uses the caller's own public IP. For \"asn\", provide ip or asn." },
                    { name: "asn", type: "string", description: "Autonomous system number as a string, e.g. \"AS15169\" or \"15169\". Alternative to ip." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Check up to 25 IPs in one round trip. Uses one request from the API quota per IP.",
                body: [
                    { name: "ips", type: "string[]", description: "Array of 1-25 IPv4 or IPv6 addresses, e.g. [\"8.8.8.8\", \"1.1.1.1\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 25 },
                    { name: "mode", type: "enum", enum: ["lookup", "security", "asn"], description: "Result for each IP: \"lookup\" (full), \"security\" or \"asn\". Default \"lookup\"." },
                    { name: "fresh", type: "boolean", description: "Set true to skip the cache and fetch live data (slower). Default false (use cached data when available)." },
                ],
            },
        ],
    },
    {
        name: "website_contact_social_extractor",
        title: "Website Contact & Social Extractor",
        description: "Find the contact details a website publishes: email addresses, phone numbers, social media profiles, feeds, and contact, about and team pages. Use this for lead enrichment, company research, or to find a way to reach a company. Returns emails, phones, social_links grouped by network, feeds, contact_pages, about_pages, team_pages and a summary of counts. By default it also reads up to 2 contact, about or team pages on the same site. Use email_validator or phone_number_validator afterwards to check a specific address or number. Read-only fetches of public pages; a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "extract",
                method: "GET",
                path: "/extract",
                description: "Contact details and social profiles for one website (default).",
                example: { url: "https://stripe.com" },
                query: [
                    { name: "url", type: "string", description: "Website URL or bare domain, e.g. https://stripe.com.", required: true },
                    { name: "crawl_pages", type: "boolean", description: "Also read up to 2 discovered contact, about or team pages on the same site. Set false for a faster single-page check. Default true." },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/extract/bulk",
                description: "Same extraction for up to 10 websites in one round trip. Uses one request from the API quota per website.",
                body: [
                    { name: "urls", type: "string[]", description: "Array of 1-10 website URLs or domains, e.g. [\"https://stripe.com\", \"https://github.com\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 10 },
                    { name: "crawl_pages", type: "boolean", description: "Also read up to 2 discovered contact, about or team pages on the same site. Set false for a faster single-page check. Default true." },
                ],
            },
        ],
    },
    {
        name: "sitemap_robots_seo_auditor",
        title: "Sitemap, Robots.txt & SEO Auditor",
        description: "Run a technical SEO audit of a website, list the URLs in its sitemap, or list the links on a page. Use this to check whether search engines and AI crawlers (GPTBot, ClaudeBot, PerplexityBot, CCBot) are allowed, review on-page SEO, or discover a site's pages. Returns, by default, a 0-100 seo_score and grade, issues, recommendations, robots.txt and AI crawler rules, sitemaps, and on-page signals (title, meta description, canonical, H1, robots tags). Use redirect_chain_auditor instead to follow one URL's redirects, and structured_data_schema_extractor for Schema.org markup. Read-only fetches of public pages; each call uses one request from the API quota.",
        operations: [
            {
                key: "audit",
                method: "GET",
                path: "/audit",
                description: "Full SEO audit with score, robots.txt and AI crawler rules, sitemaps and on-page signals (default).",
                example: { url: "https://stripe.com" },
                query: [
                    { name: "url", type: "string", description: "Target URL or bare domain. For \"audit\", a website such as https://stripe.com. For \"sitemap\", a sitemap such as https://example.com/sitemap.xml, or a site whose sitemap should be found. For \"links\", the page to scan.", required: true },
                ],
            },
            {
                key: "sitemap",
                method: "GET",
                path: "/sitemap",
                description: "List of sitemap URLs with lastmod, changefreq and priority.",
                query: [
                    { name: "url", type: "string", description: "Target URL or bare domain. For \"audit\", a website such as https://stripe.com. For \"sitemap\", a sitemap such as https://example.com/sitemap.xml, or a site whose sitemap should be found. For \"links\", the page to scan.", required: true },
                    { name: "max_urls", type: "integer", description: "Maximum sitemap URLs to return (1-1000), e.g. 50. Default 100.", min: 1, max: 1000 },
                ],
            },
            {
                key: "links",
                method: "GET",
                path: "/links",
                description: "Internal and external links on one page, with broken-link and redirect checks.",
                query: [
                    { name: "url", type: "string", description: "Target URL or bare domain. For \"audit\", a website such as https://stripe.com. For \"sitemap\", a sitemap such as https://example.com/sitemap.xml, or a site whose sitemap should be found. For \"links\", the page to scan.", required: true },
                    { name: "check_limit", type: "integer", description: "How many unique links to test with HTTP requests (0-50), e.g. 10. Use 0 to list links without testing them. Default 20.", min: 0, max: 50 },
                ],
            },
        ],
    },
    {
        name: "ssl_security_headers_auditor",
        title: "SSL/TLS Certificate & Security Headers Auditor",
        description: "Audit a website's HTTPS security: its SSL/TLS certificate, supported TLS versions and HTTP security headers. Use this to check when a certificate expires, find weak TLS settings, or see which security headers (HSTS, CSP, X-Frame-Options and others) are missing. Returns a 0-100 score, an A+ to F grade, certificate and TLS details, each security header's status, cookie flags and a list of recommendations. Only port 443 is checked; use domain_email_health with endpoint \"ssl\" for mail ports. Use domain_email_health instead for DNS and email checks, and whois_rdap_lookup for registration data. Read-only checks of public hosts; a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "audit",
                method: "GET",
                path: "/audit",
                description: "Certificate, TLS and security headers audit for one domain with score and grade (default).",
                example: { domain: "stripe.com" },
                query: [
                    { name: "domain", type: "string", description: "Domain or URL to audit, e.g. stripe.com or https://stripe.com.", required: true },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/audit/bulk",
                description: "Same audit for up to 10 domains in one round trip. Uses one request from the API quota per domain.",
                body: [
                    { name: "domains", type: "string[]", description: "Array of 1-10 domains or URLs, e.g. [\"stripe.com\", \"github.com\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 10 },
                ],
            },
        ],
    },
    {
        name: "structured_data_schema_extractor",
        title: "Structured Data & Schema.org Extractor",
        description: "Extract the structured data embedded in a web page: JSON-LD, Schema.org microdata, Open Graph and Twitter Card tags. Use this to pull machine-readable facts such as product prices, article details, recipes, events, job postings or FAQs, or to debug rich-result markup. Returns a summary, the Schema.org types found, normalized groups (products, articles, organizations, events, jobs, faqs and more), open_graph, twitter_card and the raw json_ld and microdata. Use url_metadata_tech_stack instead for a simple link preview or tech stack, and webpage_to_markdown for the readable text. Read-only fetches of public pages; a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "extract",
                method: "GET",
                path: "/extract",
                description: "Structured data from one page (default).",
                example: { url: "https://www.apple.com/iphone/" },
                query: [
                    { name: "url", type: "string", description: "Public page URL, ideally a specific product or article page, e.g. https://www.apple.com/iphone/. A bare domain also works.", required: true },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/extract/bulk",
                description: "Same extraction for up to 10 pages in one round trip. Uses one request from the API quota per page.",
                body: [
                    { name: "urls", type: "string[]", description: "Array of 1-10 page URLs, e.g. [\"https://www.apple.com/iphone/\", \"https://stripe.com\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 10 },
                ],
            },
        ],
    },
    {
        name: "feed_parser",
        title: "RSS, Atom, Podcast & News Feed Parser",
        description: "Read RSS, Atom, JSON Feed and podcast feeds, find the feeds of a website, or merge several feeds into one timeline. Use this to get the latest posts, news headlines or podcast episodes from known sources. Returns feed metadata and items with title, link, published (ISO 8601 UTC), author, summary_text, categories and enclosure. \"discover\" returns the feed URLs found for a site. \"parse\" expects a feed URL; given a normal website, call \"discover\" first. Use webpage_to_markdown to read the full text of an item. Read-only fetches of public feeds; a single call uses one request from the API quota, and aggregate uses one request per feed.",
        merged: { limit: "Maximum number of items to return, e.g. 10. Allowed range and default depend on endpoint: \"parse\" 1-200 (default 20), \"aggregate\" 1-500 (default 50)." },
        operations: [
            {
                key: "parse",
                method: "GET",
                path: "/parse",
                description: "Parse one feed into normalized items (default).",
                example: { url: "https://hnrss.org/frontpage", limit: 5 },
                query: [
                    { name: "url", type: "string", description: "For \"parse\", a direct feed URL, e.g. https://hnrss.org/frontpage. For \"discover\", a website or blog URL, e.g. https://stripe.com/blog.", required: true },
                    { name: "limit", type: "integer", description: "Maximum items to return for parse (range 1-200, default 20).", min: 1, max: 200 },
                    { name: "q", type: "string", description: "Optional keyword filter (up to 200 characters), e.g. \"open source\". Every word must appear in the item's title, summary, author or categories.", max: 200 },
                ],
            },
            {
                key: "discover",
                method: "GET",
                path: "/discover",
                description: "Find the feed URLs for a website.",
                query: [
                    { name: "url", type: "string", description: "For \"parse\", a direct feed URL, e.g. https://hnrss.org/frontpage. For \"discover\", a website or blog URL, e.g. https://stripe.com/blog.", required: true },
                    { name: "probe", type: "boolean", description: "Also try common feed paths such as /feed, /rss.xml and /atom.xml. Default true." },
                ],
            },
            {
                key: "aggregate",
                method: "POST",
                path: "/aggregate",
                description: "Merge up to 10 feeds, remove duplicates and sort newest first. Uses one request from the API quota per feed.",
                body: [
                    { name: "urls", type: "string[]", description: "Array of 1-10 feed URLs, e.g. [\"https://hnrss.org/frontpage\", \"https://feeds.bbci.co.uk/news/rss.xml\"]. Each feed uses one request from the API quota.", required: true, min: 1, max: 10 },
                    { name: "limit", type: "integer", description: "Maximum items to return for aggregate (range 1-500, default 50).", min: 1, max: 500 },
                    { name: "q", type: "string", description: "Optional keyword filter (up to 200 characters), e.g. \"open source\". Every word must appear in the item's title, summary, author or categories.", max: 200 },
                ],
            },
        ],
    },
    {
        name: "email_validator",
        title: "Email Validator & Disposable Domain Checker",
        description: "Check whether an email address is valid and likely deliverable, spot disposable addresses, and suggest typo fixes. Use this to clean a contact list or screen signup addresses. Returns verdict (valid, risky, disposable or invalid), a 0-100 score, deliverable, is_disposable, is_free_provider, is_role_account, did_you_mean, MX records and reasons. It checks syntax, the domain and DNS only; it does not contact the mailbox, so it cannot confirm that a specific inbox exists. Use domain_email_health instead to audit a domain's SPF and DMARC, and website_contact_social_extractor to find addresses on a site. Read-only; no email is sent and a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "validate",
                method: "GET",
                path: "/v1/validate",
                description: "Validate one email address (default).",
                example: { email: "jane.doe@gmial.com" },
                query: [
                    { name: "email", type: "string", description: "Email address to check, e.g. jane@gmail.com. \"Name <jane@gmail.com>\" and mailto: forms also work.", required: true },
                    { name: "check_dns", type: "boolean", description: "Look up the domain's MX records. Set false for a faster syntax and classification check only. Default true." },
                ],
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Validate up to 50 addresses in one round trip, with a summary of verdicts. Uses one request from the API quota per address.",
                body: [
                    { name: "emails", type: "string[]", description: "Array of 1-50 email addresses, e.g. [\"jane@gmail.com\", \"info@example.com\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 50 },
                    { name: "check_dns", type: "boolean", description: "Look up the domain's MX records. Set false for a faster syntax and classification check only. Default true." },
                ],
            },
        ],
    },
    {
        name: "whois_rdap_lookup",
        title: "WHOIS, RDAP & Domain Age Lookup",
        description: "Look up a domain's WHOIS/RDAP registration record or its age. Use this to find a domain's registrar, when it was created, when it expires, or how old it is. Returns registrar, registrar_abuse_email, created_at, updated_at, expires_at, domain age, days_until_expiry, statuses, nameservers and DNSSEC status. \"age\" returns a shorter age and expiry summary. Subdomains resolve to their registered domain. Use domain_email_health instead for DNS records, email authentication or an overall health score, and ssl_security_headers_auditor for certificate checks. Read-only lookups of public registry data; each call uses one request from the API quota.",
        operations: [
            {
                key: "lookup",
                method: "GET",
                path: "/v1/lookup",
                description: "Full registration record (default).",
                example: { domain: "stripe.com" },
                query: [
                    { name: "domain", type: "string", description: "Domain name, e.g. stripe.com. A subdomain, full URL or email address also works.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the 1-hour cache and fetch fresh data. Default false (use cached data when available)." },
                ],
            },
            {
                key: "age",
                method: "GET",
                path: "/v1/age",
                description: "Short summary: registrar, creation and expiry dates, age and age category.",
                query: [
                    { name: "domain", type: "string", description: "Domain name, e.g. stripe.com. A subdomain, full URL or email address also works.", required: true },
                    { name: "fresh", type: "boolean", description: "Set true to skip the 1-hour cache and fetch fresh data. Default false (use cached data when available)." },
                ],
            },
        ],
    },
    {
        name: "redirect_chain_auditor",
        title: "URL Redirect Chain & Link Auditor",
        description: "Follow a URL through every redirect to see where it really ends up, or check the HTTP status of the links on a page. Use this to expand short links, debug redirect loops or HTTP to HTTPS upgrades, strip tracking parameters, or find broken links. Returns, by default, final_url, final_status_code, redirect_count, each hop with its status code and timing, loop_detected, tracking_params and a clean_url without them. \"audit\" returns per-link results and broken_links. \"audit\" tests at most 25 links; use sitemap_robots_seo_auditor with endpoint \"links\" for up to 50 or for an SEO review, and url_metadata_tech_stack for link previews. Read-only fetches of public URLs; each call uses one request from the API quota.",
        operations: [
            {
                key: "trace",
                method: "GET",
                path: "/v1/trace",
                description: "Follow one URL's redirects and report tracking parameters (default).",
                example: { url: "http://github.com" },
                query: [
                    { name: "url", type: "string", description: "For \"trace\", the URL to follow, e.g. http://github.com or a short link. For \"audit\", the page whose links to check. http or https; a bare domain is treated as https://.", required: true },
                    { name: "follow_meta_refresh", type: "boolean", description: "Also follow redirects declared in HTML meta refresh tags. Default false (HTTP redirects only)." },
                ],
            },
            {
                key: "audit",
                method: "GET",
                path: "/v1/audit",
                description: "Test the status of links found on a page and list broken ones.",
                query: [
                    { name: "url", type: "string", description: "For \"trace\", the URL to follow, e.g. http://github.com or a short link. For \"audit\", the page whose links to check. http or https; a bare domain is treated as https://.", required: true },
                    { name: "max_links", type: "integer", description: "Maximum links to test (1-25), e.g. 10. Default 20.", min: 1, max: 25 },
                    { name: "include_external", type: "boolean", description: "Include links to other domains. Set false to test only links on the same site. Default true." },
                    { name: "check_assets", type: "boolean", description: "Also test resources referenced by <link href> tags, such as stylesheets, icons and feeds. Default false." },
                ],
            },
        ],
    },
    {
        name: "pdf_to_markdown",
        title: "PDF to Markdown & Text Extractor",
        description: "Extract text and Markdown from a PDF hosted at a public URL. Use this to read, summarize or index PDFs such as reports, manuals and papers. Returns markdown, plain text, a per-page breakdown in pages, document metadata (title, author, dates), total_pages, extracted_pages and word_count. Limits: direct http/https link to a PDF of at most 15 MB; local files are not supported. Only the first 20 pages are read unless max_pages is raised, and scanned PDFs without a text layer return little or no text (has_text_layer is false). Set include_pages to false to reduce the response size. Use webpage_to_markdown instead for HTML pages. Read-only downloads; each PDF call uses one request from the API quota, regardless of the number of pages.",
        operations: [
            {
                key: "extract",
                method: "GET",
                path: "/v1/extract",
                description: "Extract text and Markdown from a remote PDF.",
                example: { url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
                query: [
                    { name: "url", type: "string", description: "Direct public http/https URL of a PDF up to 15 MB, e.g. https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf. Local file paths are not supported.", required: true },
                    { name: "max_pages", type: "integer", description: "Maximum pages to extract, starting at page 1 (1-200), e.g. 5. Default 20.", min: 1, max: 200 },
                    { name: "include_pages", type: "boolean", description: "Include the per-page breakdown as well as the combined output. Set false for a smaller response. Default true." },
                    { name: "markdown", type: "boolean", description: "Include Markdown output. Set false to get plain text only. Default true." },
                    { name: "password", type: "string", description: "Password for an encrypted PDF, only if one is needed. Omit for normal PDFs." },
                ],
            },
        ],
    },
    {
        name: "phone_number_validator",
        title: "Phone Number Validator & Carrier Lookup",
        description: "Validate, format and look up phone numbers from any country. Use this to normalize numbers to E.164, clean a contact list, or find a number's country, line type and time zone. Returns is_valid, is_possible, verdict, e164, international, national and rfc3966 formats, country, number_type (such as MOBILE or FIXED_LINE), location, original carrier and timezones. Based on numbering-plan data: it does not call or text the number or confirm it is in service, and carrier may be outdated for ported numbers. Use website_contact_social_extractor instead to find numbers published on a website. Read-only; a single call uses one request from the API quota, and bulk uses one request per item.",
        operations: [
            {
                key: "validate",
                method: "GET",
                path: "/v1/validate",
                description: "Validate, format and look up one number (default).",
                example: { phone: "+14155552671" },
                query: [
                    { name: "phone", type: "string", description: "Phone number, preferably in international format, e.g. \"+14155552671\". For national format like \"(415) 555-2671\", also set region.", required: true },
                    { name: "region", type: "string", description: "Two-letter ISO 3166-1 country code used when the number has no + country code, e.g. \"GB\". Default \"US\"." },
                    { name: "lang", type: "string", description: "Language code for location and carrier names, e.g. \"es\", \"fr\" or \"de\". Default \"en\"." },
                ],
            },
            {
                key: "regions",
                method: "GET",
                path: "/v1/regions",
                description: "List supported region codes. Takes no arguments.",
            },
            {
                key: "bulk",
                method: "POST",
                path: "/v1/bulk",
                description: "Validate up to 50 numbers in one round trip, with a summary. Uses one request from the API quota per number.",
                body: [
                    { name: "numbers", type: "string[]", description: "Array of 1-50 phone numbers, e.g. [\"+14155552671\", \"+442079460958\"]. Each item uses one request from the API quota.", required: true, min: 1, max: 50 },
                    { name: "default_region", type: "string", description: "Two-letter ISO 3166-1 country code used for numbers without a + country code, e.g. \"GB\". Default \"US\"." },
                    { name: "lang", type: "string", description: "Language code for location and carrier names, e.g. \"es\", \"fr\" or \"de\". Default \"en\"." },
                ],
            },
        ],
    },
];
const q = (k) => '"' + k + '"';
export function paramsOf(op) {
    return [...(op.query ?? []), ...(op.body ?? [])];
}
/** The hint appended to validation errors for this parameter. */
function hint(p) {
    return p.name + ": " + p.description;
}
function paramSchema(p, required = false) {
    let s;
    const wrongType = (iss) => (iss.input === undefined ? "missing required argument. " : "expected " + (p.type === "string[]" ? "an array of strings" : p.type === "integer" ? "an integer" : "a " + p.type) + ". ") + hint(p);
    const e = { error: wrongType };
    switch (p.type) {
        case "string":
            s = z.string(e);
            break;
        case "boolean":
            s = z.boolean(e);
            break;
        case "integer": {
            let n = z.number(e).int(e);
            const range = { error: () => "out of range. " + hint(p) };
            if (p.min !== undefined)
                n = n.min(p.min, range);
            if (p.max !== undefined)
                n = n.max(p.max, range);
            s = n;
            break;
        }
        case "string[]":
            s = z.array(z.string(e), e);
            break;
        case "enum":
            s = z.enum((p.enum ?? []), { error: () => "invalid option. " + hint(p) });
            break;
    }
    const described = s.describe(p.description);
    return required ? described : described.optional();
}
/** Parameters that every endpoint of the tool needs, so they can be declared required in the schema. */
export function alwaysRequiredParams(tool) {
    const required = new Set();
    const first = tool.operations[0];
    for (const p of paramsOf(first)) {
        if (p.required !== true)
            continue;
        const everywhere = tool.operations.every((op) => paramsOf(op).some((x) => x.name === p.name && x.required === true));
        if (everywhere)
            required.add(p.name);
    }
    return required;
}
function keyList(keys) {
    const list = keys.map(q);
    return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " or " + list[list.length - 1];
}
/** Explain, per endpoint, when a parameter is needed or used. */
function usageNote(tool, name, isAlwaysRequired) {
    if (tool.operations.length < 2)
        return "";
    const needed = [];
    const notNeeded = [];
    const used = [];
    for (const op of tool.operations) {
        const p = paramsOf(op).find((x) => x.name === name);
        if (p)
            used.push(op.key);
        if (p?.required === true)
            needed.push(op.key);
        else
            notNeeded.push(op.key);
    }
    if (!isAlwaysRequired && needed.length && notNeeded.length) {
        if (needed.length > 1 && notNeeded.length === 1)
            return " Required unless endpoint is " + q(notNeeded[0]) + ".";
        return " Required when endpoint is " + keyList(needed) + ".";
    }
    if (used.length < tool.operations.length && !tool.merged?.[name])
        return " Used only when endpoint is " + keyList(used) + ".";
    return "";
}
/** Build the zod input shape for a tool: an 'endpoint' selector plus the union of all operation parameters. */
export function buildInputShape(tool, prefix = "") {
    const shape = {};
    if (tool.operations.length > 1) {
        const keys = tool.operations.map((o) => o.key);
        // Paths include the route prefix so they match the paths documented elsewhere.
        const lines = tool.operations.map((o) => q(o.key) + " = " + o.method + " " + prefix + o.path + ": " + o.description);
        shape.endpoint = z
            .enum(keys, { error: () => "unknown endpoint for " + tool.name + ". Choose one of: " + keys.join(", ") + "." })
            .optional()
            .describe("Which endpoint to call. Default " + q(tool.operations[0].key) + ". Options: " + lines.join(" | "));
    }
    const seen = new Map();
    for (const op of tool.operations) {
        for (const p of paramsOf(op)) {
            const prev = seen.get(p.name);
            if (prev && prev.type !== p.type) {
                throw new Error("Parameter " + q(p.name) + " of " + tool.name + " has conflicting types.");
            }
            if (!prev) {
                seen.set(p.name, { ...p });
                continue;
            }
            // The shared schema accepts the union of all endpoints' ranges; each endpoint's own
            // range is enforced at call time.
            prev.min = prev.min === undefined || p.min === undefined ? undefined : Math.min(prev.min, p.min);
            prev.max = prev.max === undefined || p.max === undefined ? undefined : Math.max(prev.max, p.max);
        }
    }
    // A parameter is declared required when every endpoint of the tool requires it (this includes
    // single-endpoint tools). Otherwise it stays optional here and is checked at call time against
    // the selected endpoint, with the per-endpoint requirement spelled out in its description.
    const always = alwaysRequiredParams(tool);
    for (const [name, p] of seen) {
        const isRequired = always.has(name);
        const text = (tool.merged?.[name] ?? p.description).trimEnd() + usageNote(tool, name, isRequired);
        shape[name] = paramSchema({ ...p, description: text }, isRequired);
    }
    return shape;
}
export function describeTool(tool, _prefix) {
    let text = tool.description;
    // Multi-endpoint tools list their endpoint keys once, without repeating the method/path mapping
    // that the 'endpoint' enum in the input schema already documents.
    if (tool.operations.length > 1) {
        const keys = tool.operations.map((o, i) => (i === 0 ? q(o.key) + " (default)" : q(o.key))).join(", ");
        text += ' Endpoints (set the "endpoint" argument): ' + keys + ".";
    }
    const example = tool.operations[0].example;
    if (example)
        text += " Example: " + JSON.stringify(example) + ".";
    return text;
}
