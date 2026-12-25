# CleanPayload MCP Server

[![M8ven Score](https://m8ven.ai/badge/mcp/cleanpayload-mcp-server-ufypda?v=8d3ca97db2950d1b9493c76b3a82cc29)](https://m8ven.ai/mcp/cleanpayload-mcp-server-ufypda?s=readme)

Official [Model Context Protocol](https://modelcontextprotocol.io) server for [CleanPayload](https://cleanpayload.com). One Direct All-Access API key gives Cursor, Claude Desktop, Windsurf, and other MCP clients access to all 15 CleanPayload web-data and developer APIs, plus a usage check so an agent can see how much quota is left.

## What it does

The server runs locally over stdio and exposes 16 tools: one tool per CleanPayload API, and `cleanpayload_usage`. Each API tool that wraps more than one endpoint has an `endpoint` argument for choosing which of that API's endpoints to call (for example, `webpage_to_markdown` can return Markdown, a structured article, or RAG chunks). Responses are the API's JSON, returned as text.

Requests go to `https://api.cleanpayload.com` with your key in the `X-API-Key` header.

## Get an API key

Get a Direct All-Access key at **[cleanpayload.com/direct-api](https://cleanpayload.com/direct-api)**. One key covers all 15 APIs.

| Plan | Price | Requests | Rate limit |
| --- | --- | --- | --- |
| Starter Pack | $5 one-time | 5,000 requests, never expires | 30 requests/min |
| Indie | $9/month | 25,000 requests/month | 60 requests/min |
| Pro | $24/month | 100,000 requests/month | 120 requests/min |
| Scale | $32/month | 175,000 requests/month | 180 requests/min |

## Setup

Requires Node.js 18 or newer. Run it directly with npx:

```bash
npx -y @cleanpayload/mcp-server
```

You can also run it straight from GitHub with `npx -y github:CleanPayload/mcp-server`.

Or clone and build it:

```bash
git clone https://github.com/CleanPayload/mcp-server.git
cd mcp-server
npm install
npm run build
node lib/index.js
```

Set your key as the `CLEANPAYLOAD_API_KEY` environment variable in the client config below.

### Cursor

Add this to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "cleanpayload": {
      "command": "npx",
      "args": ["-y", "@cleanpayload/mcp-server"],
      "env": {
        "CLEANPAYLOAD_API_KEY": "your-cleanpayload-api-key"
      }
    }
  }
}
```

### Claude Desktop

Add this to `claude_desktop_config.json` (Settings → Developer → Edit Config):

```json
{
  "mcpServers": {
    "cleanpayload": {
      "command": "npx",
      "args": ["-y", "@cleanpayload/mcp-server"],
      "env": {
        "CLEANPAYLOAD_API_KEY": "your-cleanpayload-api-key"
      }
    }
  }
}
```

### Windsurf

Add this to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "cleanpayload": {
      "command": "npx",
      "args": ["-y", "@cleanpayload/mcp-server"],
      "env": {
        "CLEANPAYLOAD_API_KEY": "your-cleanpayload-api-key"
      }
    }
  }
}
```

If you built from a clone, use `"command": "node"` and `"args": ["/absolute/path/to/mcp-server/lib/index.js"]` instead.

## Tools

| Tool | What it does | Endpoints (`endpoint` argument) |
| --- | --- | --- |
| `domain_email_health` | Registration (RDAP), DNS records and provider, MX/SPF/DMARC/BIMI, TLS certificate, and a combined 0-100 health report. | `report` (default), `domain`, `dns`, `email_auth`, `ssl`, `bulk` |
| `url_metadata_tech_stack` | Link previews, technology detection, JSON-LD and page stats, redirect and security-header trace, all-in-one analysis. | `preview` (default), `tech`, `schema`, `redirects`, `analyze`, `bulk` |
| `webpage_to_markdown` | Page to clean Markdown, structured article extraction, RAG chunks, feed parsing, bulk extraction. | `markdown` (default), `article`, `chunks`, `feed`, `bulk` |
| `sec_edgar_filings` | SEC company search and profiles, filing history, XBRL financials, insider filings (Forms 3/4/5). | `company` (default), `search`, `filings`, `financials`, `insiders` |
| `ip_geolocation_threat_intel` | IP geolocation, ASN/BGP, reverse DNS, datacenter/hosting/Tor screening and risk score. | `lookup` (default), `security`, `asn`, `bulk` |
| `website_contact_social_extractor` | Emails, phone numbers, social profiles, feeds, and contact pages from a website. | `extract` (default), `bulk` |
| `sitemap_robots_seo_auditor` | SEO audit with robots.txt and AI-crawler rules, sitemap parsing, link extraction and broken-link checks. | `audit` (default), `sitemap`, `links` |
| `ssl_security_headers_auditor` | TLS certificate, protocols, and security headers with a score and letter grade. | `audit` (default), `bulk` |
| `structured_data_schema_extractor` | JSON-LD, Open Graph, Twitter Cards, and microdata from a page. | `extract` (default), `bulk` |
| `feed_parser` | Parse RSS, Atom, JSON Feed, and podcast feeds; discover feeds; merge up to 10 feeds. | `parse` (default), `discover`, `aggregate` |
| `email_validator` | Syntax, disposable domains, typo suggestions, role/free flags, MX lookup, and a 0-100 score. | `validate` (default), `bulk` |
| `whois_rdap_lookup` | Full WHOIS/RDAP registration record, or a short domain age and expiry summary. | `lookup` (default), `age` |
| `redirect_chain_auditor` | Trace a URL's redirect chain and tracking parameters, or check the status of links on a page. | `trace` (default), `audit` |
| `pdf_to_markdown` | Text and Markdown from a PDF URL, with per-page text and metadata. | none (single endpoint) |
| `phone_number_validator` | Validate, format, and look up phone numbers; list supported regions; bulk validation. | `validate` (default), `regions`, `bulk` |
| `cleanpayload_usage` | Plan, quota, and remaining requests for your API key (`GET /v1/keys/usage`). | none |

## Configuration

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `CLEANPAYLOAD_API_KEY` | Yes | none | Your Direct All-Access API key, sent as `X-API-Key`. |
| `CLEANPAYLOAD_API_BASE_URL` | No | `https://api.cleanpayload.com` | Override the API base URL. |
| `CLEANPAYLOAD_TIMEOUT_MS` | No | `60000` | Request timeout in milliseconds. |
| `CLEANPAYLOAD_ROUTE_PREFIXES` | No | built-in prefixes | JSON object overriding the path prefix for one or more APIs, e.g. `{"sec_edgar_filings":"/sec"}`. |

## Errors

- **Missing key:** tool calls return a message saying `CLEANPAYLOAD_API_KEY` is not set, with a link to [cleanpayload.com/direct-api](https://cleanpayload.com/direct-api). The server still starts so clients can list tools.
- **401 / 403:** the API key was rejected.
- **402:** quota exhausted or payment required.
- **429:** rate limit or plan quota reached; the message includes `Retry-After` when the API sends it.
- **422 or other 4xx:** the API's JSON error is returned along with the status.

## Official MCP Registry

Our name in the [Official MCP Registry](https://registry.modelcontextprotocol.io) is `io.github.CleanPayload/mcp-server`. The registry metadata lives in [`server.json`](server.json).

## Development

```bash
npm install
npm run build
node test/smoke.mjs
```

The smoke test starts the compiled server over stdio, checks that all 16 tools register with valid JSON schemas, and checks request paths and error messages against a local mock API.

## Links

- Direct All-Access API: [cleanpayload.com/direct-api](https://cleanpayload.com/direct-api)
- API catalog and docs: [cleanpayload.com](https://cleanpayload.com)
- Code examples: [CleanPayload/api-examples](https://github.com/CleanPayload/api-examples)
- Contact: [contact@cleanpayload.com](mailto:contact@cleanpayload.com)

## License

[MIT](LICENSE)

## Glama listing

[![CleanPayload MCP Server on Glama](https://glama.ai/mcp/servers/CleanPayload/mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/CleanPayload/mcp-server)

The CleanPayload MCP server is listed on [Glama](https://glama.ai/mcp/servers/CleanPayload/mcp-server), where you can browse its tools, check its quality score, and try it online with the MCP Inspector before installing.
