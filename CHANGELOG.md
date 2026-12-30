# Changelog

## 1.1.1 (2026-12-30)

- Corrected the README, server instructions, tool descriptions and quota error guidance to explain that a bulk call uses one request per item, including each feed in `feed_parser` aggregate. Bulk calls still save round trips and use only one slot of the per-minute limit.
- Wording-only release. Tool names, arguments, behavior and pricing are unchanged.

## 1.1.0 (2026-12-28)

This release helps AI agents choose the right CleanPayload tool and call it correctly the first time. All tool names, arguments, and endpoints stay the same, and valid calls return the same results as before.

### Improved

- Rewrote all 16 tool descriptions to lead with what the tool does, when to use it, what it returns, and when another tool fits better. Each API tool now shows an example call.
- Parameter descriptions now include examples, formats, allowed ranges, defaults, and which endpoints use them.
- Added local validation for ranges, bulk sizes, and common input mistakes. Rejected calls explain the fix and don't use any quota.
- When `endpoint` is left out and the arguments only fit one other endpoint, that endpoint is used, such as `bulk` when only `urls` is given.
- Errors for missing or invalid keys, exhausted quota, inactive subscriptions, rate limits, and timeouts now say what to do next. Key and quota errors link to our pricing and our free browser playground.
- Expanded the server instructions and refreshed the README with more client setups, example prompts, and troubleshooting.
- Expanded the test suite to cover every endpoint.

### Fixed

- `feed_parser` now accepts up to 500 items for `aggregate`, matching the API. It was capped at 200.
- `sec_edgar_filings` now documents the separate `limit` ranges and defaults for each endpoint.
- `ip_geolocation_threat_intel` no longer says `ip` is required, and passing only `asn` now looks up that ASN instead of the caller's own IP.
- `domain_email_health` now presents its `dns` endpoint as the place for DNS lookups.
- `redirect_chain_auditor` now describes `check_assets` accurately.
- `phone_number_validator` accepts `region` and `default_region` for either validation endpoint.
- A `password` for `pdf_to_markdown` is now sent in the request body instead of the URL.
- HTTP 404 responses for a missing target are no longer described as a missing endpoint.

## 1.0.4 (2026-12-26)

- Clarified overlapping endpoint descriptions.
- Added npm publishing with provenance through GitHub Actions.

## 1.0.3 (2026-12-25)

- Upgraded Zod to 4.6.7.

## 1.0.2 (2026-12-25)

- Declared all four MCP tool annotation hints.

## 1.0.1 (2026-12-24)

- Set the Official MCP Registry name to `io.github.CleanPayload/mcp-server`.

## 1.0.0 (2026-12-24)

- First stable release with 16 tools.
