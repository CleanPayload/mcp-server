# CleanPayload MCP Server

[![M8ven Score](https://m8ven.ai/badge/mcp/cleanpayload-mcp-server-ufypda?v=8d3ca97db2950d1b9493c76b3a82cc29)](https://m8ven.ai/mcp/cleanpayload-mcp-server-ufypda?s=readme)

Give your AI agent live web, domain, security, and company data through one [MCP](https://modelcontextprotocol.io) server and one API key.

We built this official [CleanPayload](https://cleanpayload.com) server so Claude, Cursor, VS Code, and other MCP clients can read pages as Markdown, check DNS and SSL, validate emails and phone numbers, look up IPs, and pull SEC filings. It runs locally over stdio and exposes 16 read-only tools: one for each of our 15 APIs, plus a usage check.

## What's free and what needs a key

| | Free | With an API key |
| --- | --- | --- |
| Install the server and browse all 16 tools in your MCP client | Yes | Yes |
| Run any of the 15 APIs in our [browser playground](https://cleanpayload.com/playground), up to 15 calls per hour | Yes | Yes |
| Use our [free web tools](https://cleanpayload.com/tools) | Yes | Yes |
| Run tool calls from your MCP client | No | Yes |
| Bulk requests and the full set of endpoints | No | Yes |

The MCP server itself is open source under the MIT license. Tool calls run against `https://api.cleanpayload.com`, so they need a Direct All-Access key. The free playground and web tools work in your browser only.

### Get an API key

Get a key at **[cleanpayload.com/direct-api](https://cleanpayload.com/direct-api)**. Every plan covers all 15 APIs.

| Plan | Price | Requests | Rate limit |
| --- | --- | --- | --- |
| Starter Pack | $5 one-time | 5,000 requests, never expires | 30 requests/min |
| Indie | $9/month | 25,000 requests/month | 60 requests/min |
| Pro | $24/month | 100,000 requests/month | 120 requests/min |
| Scale | $32/month | 175,000 requests/month | 180 requests/min |

With a Direct API key, a single lookup, including a PDF call, counts as one request. A bulk call counts as one request per item, so checking 25 domains with `bulk` uses 25 requests. Merging feeds with `feed_parser` (`aggregate`) counts one request per feed. Bulk calls still save round trips, and each bulk call uses only one slot of your per-minute limit.

If a bulk call needs more requests than you have left, we reject it with HTTP 402 and charge nothing. We refund requests that fail with a server error (HTTP 5xx). `cleanpayload_usage` and calls that fail local input validation don't use any quota.

## Quick install

You need Node.js 18 or newer. Replace `your-cleanpayload-api-key` in the snippets below with your `cp_live_` key, then restart your client.

### Claude Desktop

Open **Settings → Developer → Edit Config** and add this to `claude_desktop_config.json`:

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

### Cursor

Add this to `~/.cursor/mcp.json` for all projects. A project file (`.cursor/mcp.json`) works too, but keep your key out of version control.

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

### VS Code

Run **MCP: Open User Configuration** from the Command Palette, or create `.vscode/mcp.json`. VS Code asks for your key the first time the server starts and stores it securely.

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "cleanpayload-key",
      "description": "CleanPayload API key",
      "password": true
    }
  ],
  "servers": {
    "cleanpayload": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@cleanpayload/mcp-server"],
      "env": {
        "CLEANPAYLOAD_API_KEY": "${input:cleanpayload-key}"
      }
    }
  }
}
```

### Claude Code

```bash
claude mcp add --transport stdio --env CLEANPAYLOAD_API_KEY=your-cleanpayload-api-key --scope user cleanpayload -- npx -y @cleanpayload/mcp-server
```

### Codex

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.cleanpayload]
command = "npx"
args = ["-y", "@cleanpayload/mcp-server"]
env = { "CLEANPAYLOAD_API_KEY" = "your-cleanpayload-api-key" }
```

### Windsurf, Gemini CLI, Cline, and other clients

Most other clients accept the same `"mcpServers"` block shown for Claude Desktop:

| Client | Where it goes |
| --- | --- |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` |
| Gemini CLI | `~/.gemini/settings.json` |
| Cline | `cline_mcp_settings.json` |
| Anything else | Use a stdio server with command `npx`, arguments `-y @cleanpayload/mcp-server`, and the `CLEANPAYLOAD_API_KEY` environment variable. |

## Tools

Most tools cover several related lookups. The `endpoint` argument picks one, and your agent normally chooses it from your prompt.

| Tool | What it does | Endpoints | Try asking |
| --- | --- | --- | --- |
| `domain_email_health` | DNS records, SPF/DMARC/MX email setup, and a 0-100 domain health score. | `report` (default), `domain`, `dns`, `email_auth`, `ssl`, `bulk` | "Check the SPF and DMARC setup for github.com." |
| `url_metadata_tech_stack` | Link previews and the technologies a website uses. | `preview` (default), `tech`, `schema`, `redirects`, `analyze`, `bulk` | "What tech stack does shopify.com use?" |
| `webpage_to_markdown` | A web page as clean Markdown, a structured article, or RAG chunks. | `markdown` (default), `article`, `chunks`, `feed`, `bulk` | "Summarize the Wikipedia article on HTTPS." |
| `sec_edgar_filings` | SEC company profiles, filings, financials, and insider filings. | `company` (default), `search`, `filings`, `financials`, `insiders` | "Show Apple's revenue and net income for the last 3 years." |
| `ip_geolocation_threat_intel` | IP location, network owner, and datacenter or Tor risk signals. | `lookup` (default), `security`, `asn`, `bulk` | "Is 1.1.1.1 a datacenter IP, and who runs that network?" |
| `website_contact_social_extractor` | Emails, phone numbers, and social profiles published on a site. | `extract` (default), `bulk` | "Find the social profiles and contact page for python.org." |
| `sitemap_robots_seo_auditor` | Technical SEO audits, AI crawler rules, sitemaps, and page links. | `audit` (default), `sitemap`, `links` | "Does nytimes.com block AI crawlers like GPTBot?" |
| `ssl_security_headers_auditor` | SSL/TLS certificate and security headers, graded A+ to F. | `audit` (default), `bulk` | "When does the SSL certificate for stripe.com expire?" |
| `structured_data_schema_extractor` | JSON-LD, Schema.org, microdata, and Open Graph data. | `extract` (default), `bulk` | "What Schema.org markup is on apple.com?" |
| `feed_parser` | RSS, Atom, and podcast feeds, feed discovery, and merged feeds. | `parse` (default), `discover`, `aggregate` | "Give me the 5 latest Hacker News front page stories." |
| `email_validator` | Syntax, disposable domains, typo fixes, and MX checks. | `validate` (default), `bulk` | "Is jane@gmial.com a valid email address?" |
| `whois_rdap_lookup` | Domain registrar, registration dates, age, and expiry. | `lookup` (default), `age` | "How old is the domain github.com, and who registered it?" |
| `redirect_chain_auditor` | Every redirect hop, tracking parameters, and broken links. | `trace` (default), `audit` | "Trace the redirects for http://github.com." |
| `pdf_to_markdown` | Text and Markdown from a public PDF link. | none | "Summarize the first 5 pages of this PDF link." |
| `phone_number_validator` | Validation, E.164 formatting, country, and line type. | `validate` (default), `regions`, `bulk` | "Format (415) 555-2671 in E.164 and tell me its time zone." |
| `cleanpayload_usage` | Your plan, usage, and remaining quota. | none | "How many CleanPayload requests do I have left?" |

## How it behaves

- Results come back as the API's JSON in a text response, with no fields removed.
- Every tool is marked read-only, non-destructive, idempotent, and open-world using standard MCP annotations.
- If `endpoint` is left out and the arguments only fit one other endpoint, we use that one. For example, passing `urls` to a tool selects its `bulk` endpoint.
- Missing or invalid arguments are caught locally with a message that explains how to fix them.
- Your key is sent only to the configured API, in the `X-API-Key` header. Requests carry the User-Agent `cleanpayload-mcp-server/<version>`, which lets us measure MCP usage.

## Configuration

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `CLEANPAYLOAD_API_KEY` | Yes | none | Your Direct All-Access API key. |
| `CLEANPAYLOAD_TIMEOUT_MS` | No | `60000` | Request timeout in milliseconds. |
| `CLEANPAYLOAD_API_BASE_URL` | No | `https://api.cleanpayload.com` | Override the API base URL. Your key is sent to this address. |
| `CLEANPAYLOAD_ROUTE_PREFIXES` | No | built-in | JSON object that overrides path prefixes, e.g. `{"sec_edgar_filings":"/sec"}`. |

## Troubleshooting

| Problem | What to do |
| --- | --- |
| `CLEANPAYLOAD_API_KEY is not set` or mentions a placeholder | Put your real key in the `env` block of this server's config and fully restart the client. Desktop apps often don't see variables exported in your shell. |
| HTTP 401 or 403: key rejected | Copy the whole `cp_live_` key again, without extra quotes or spaces. Keys from RapidAPI or our Chrome extensions don't work here. |
| HTTP 402: quota exhausted, bulk call larger than remaining quota, or inactive subscription | Check `cleanpayload_usage`. A bulk call larger than your remaining quota is rejected and charges nothing, and you can send a smaller batch with the same key. Otherwise, get a new key or another plan at [cleanpayload.com/direct-api](https://cleanpayload.com/direct-api). |
| HTTP 429: rate limit | Wait the number of seconds shown. Ask your agent to use a `bulk` endpoint instead of many parallel calls. |
| HTTP 400, 404, or 422 | The API couldn't handle that input. Follow the hint in the message. Private and local addresses aren't reachable. |
| HTTP 5xx or a timeout | The target site may be slow or down. Try fewer items or pages, or raise `CLEANPAYLOAD_TIMEOUT_MS`. Our live status is at [cleanpayload.com/status](https://cleanpayload.com/status). |
| `spawn npx ENOENT` or the server won't start | Install Node.js, or replace `npx` with its full path (`which npx` on macOS and Linux, `where npx` on Windows). |
| Windows: the server won't start | Use `"command": "cmd"` and `"args": ["/c", "npx", "-y", "@cleanpayload/mcp-server"]`. |
| An older version keeps running | Use `@cleanpayload/mcp-server@latest` in `args`, or clear the npx cache. |
| The response is too large | Lower `limit` or `max_chars`, or set `include_pages` to `false` for PDFs. |
| A web page comes back nearly empty | We read the HTML the site serves. Pages that need a login or JavaScript to render may have little content. |

Still stuck? Email us at [contact@cleanpayload.com](mailto:contact@cleanpayload.com) or open an [issue](https://github.com/CleanPayload/mcp-server/issues).

## Run from source

```bash
git clone https://github.com/CleanPayload/mcp-server.git
cd mcp-server
npm install
npm test
node lib/index.js
```

`npm test` builds the server and runs it over stdio against a local mock API. It checks every tool and endpoint, input validation, and error messages, so you don't need a key. To use this build in a client, set `"command": "node"` and `"args": ["/absolute/path/to/mcp-server/lib/index.js"]`. You can also run `npx -y github:CleanPayload/mcp-server`.

## Official MCP Registry

Our name in the [Official MCP Registry](https://registry.modelcontextprotocol.io) is `io.github.CleanPayload/mcp-server`. The registry metadata lives in [`server.json`](server.json).

## Links

- [MCP server overview](https://cleanpayload.com/mcp)
- [Direct All-Access API and pricing](https://cleanpayload.com/direct-api)
- [Code examples](https://github.com/CleanPayload/api-examples)
- [Changelog](https://github.com/CleanPayload/mcp-server/blob/main/CHANGELOG.md)
- [contact@cleanpayload.com](mailto:contact@cleanpayload.com)

## License

[MIT](LICENSE)

## Glama listing

[![CleanPayload MCP Server on Glama](https://glama.ai/mcp/servers/CleanPayload/mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/CleanPayload/mcp-server)

The CleanPayload MCP server is listed on [Glama](https://glama.ai/mcp/servers/CleanPayload/mcp-server), where you can browse its tools, check its quality score, and try it online with the MCP Inspector before installing.
