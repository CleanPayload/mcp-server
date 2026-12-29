#!/usr/bin/env node
// Smoke test: starts the compiled MCP server over stdio, lists tools, checks schemas,
// and exercises error paths against a local mock API (no real key or network needed).
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entry = path.join(root, "lib", "index.js");

const EXPECTED = [
  "domain_email_health",
  "url_metadata_tech_stack",
  "webpage_to_markdown",
  "sec_edgar_filings",
  "ip_geolocation_threat_intel",
  "website_contact_social_extractor",
  "sitemap_robots_seo_auditor",
  "ssl_security_headers_auditor",
  "structured_data_schema_extractor",
  "feed_parser",
  "email_validator",
  "whois_rdap_lookup",
  "redirect_chain_auditor",
  "pdf_to_markdown",
  "phone_number_validator",
  "cleanpayload_usage",
];

let failures = 0;
function check(cond, msg) {
  if (cond) console.log("  ok   " + msg);
  else {
    failures++;
    console.log("  FAIL " + msg);
  }
}

class McpClient {
  constructor(env) {
    this.proc = spawn(process.execPath, [entry], { env: { ...process.env, ...env }, stdio: ["pipe", "pipe", "pipe"] });
    this.buf = "";
    this.pending = new Map();
    this.nextId = 1;
    this.stderr = "";
    this.proc.stderr.on("data", (d) => (this.stderr += d.toString()));
    this.proc.stdout.on("data", (d) => {
      this.buf += d.toString();
      let i;
      while ((i = this.buf.indexOf("\n")) >= 0) {
        const line = this.buf.slice(0, i).trim();
        this.buf = this.buf.slice(i + 1);
        if (!line) continue;
        const msg = JSON.parse(line);
        if (msg.id !== undefined && this.pending.has(msg.id)) {
          this.pending.get(msg.id)(msg);
          this.pending.delete(msg.id);
        }
      }
    });
  }
  send(method, params) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("timeout waiting for " + method)), 15000);
      this.pending.set(id, (m) => {
        clearTimeout(t);
        resolve(m);
      });
      this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  }
  notify(method, params) {
    this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
  }
  async init() {
    const r = await this.send("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "smoke-test", version: "1.0.0" },
    });
    this.notify("notifications/initialized", {});
    return r;
  }
  async listTools() {
    return (await this.send("tools/list", {})).result.tools;
  }
  async call(name, args = {}) {
    return (await this.send("tools/call", { name, arguments: args })).result;
  }
  close() {
    this.proc.kill();
  }
}

// Local mock of the CleanPayload API.
const seen = [];
let mockStatus = 200;
let mockBody = null;
let mockDelay = 0;
const mock = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    seen.push({ method: req.method, url: req.url, key: req.headers["x-api-key"], body, ua: req.headers["user-agent"] });
    if (mockDelay) return void setTimeout(() => res.end("{}"), mockDelay);
    res.writeHead(mockStatus, { "content-type": "application/json", ...(mockStatus === 429 ? { "retry-after": "30" } : {}) });
    res.end(typeof mockBody === "string" ? mockBody : JSON.stringify(mockBody || { mock: true, path: req.url, status: mockStatus }));
  });
});
await new Promise((r) => mock.listen(0, "127.0.0.1", r));
const mockBase = "http://127.0.0.1:" + mock.address().port;

check(fs.existsSync(entry), "compiled server exists at lib/index.js");

console.log("\n1. Tool registration and schemas");
const c1 = new McpClient({ CLEANPAYLOAD_API_KEY: "test-key", CLEANPAYLOAD_API_BASE_URL: mockBase });
const init = await c1.init();
check(init.result?.serverInfo?.name === "cleanpayload-mcp-server", "initialize returns serverInfo cleanpayload-mcp-server");
const tools = await c1.listTools();
const names = tools.map((t) => t.name);
check(tools.length === 16, "exactly 16 tools registered (got " + tools.length + ")");
for (const n of EXPECTED) check(names.includes(n), "tool registered: " + n);
for (const t of tools) {
  const s = t.inputSchema;
  const valid = s && s.type === "object" && typeof s.properties === "object";
  let roundTrip = false;
  try {
    JSON.parse(JSON.stringify(s));
    roundTrip = true;
  } catch {}
  check(valid && roundTrip, "valid JSON schema for " + t.name + " (" + Object.keys(s?.properties ?? {}).length + " properties)");
  check(typeof t.description === "string" && t.description.length > 20, "description present for " + t.name);
}

console.log("\n2. Requests reach the expected paths with X-API-Key");
const calls = [
  ["domain_email_health", { domain: "stripe.com" }, "GET", "/v1/report?domain=stripe.com"],
  ["domain_email_health", { endpoint: "ssl", host: "stripe.com", port: 443 }, "GET", "/v1/ssl?host=stripe.com&port=443"],
  ["domain_email_health", { endpoint: "bulk", domains: ["a.com", "b.com"], fresh: true }, "POST", "/v1/bulk?fresh=true"],
  ["url_metadata_tech_stack", { url: "https://stripe.com" }, "GET", "/meta/v1/preview?url=https%3A%2F%2Fstripe.com"],
  ["webpage_to_markdown", { endpoint: "chunks", url: "https://example.com", chunk_size: 800 }, "GET", "/reader/v1/chunks?url=https%3A%2F%2Fexample.com&chunk_size=800"],
  ["sec_edgar_filings", { ticker: "AAPL" }, "GET", "/sec/v1/company?ticker=AAPL"],
  ["sec_edgar_filings", { endpoint: "search", q: "apple" }, "GET", "/sec/v1/search?q=apple"],
  ["ip_geolocation_threat_intel", { ip: "8.8.8.8" }, "GET", "/ip/v1/lookup?ip=8.8.8.8"],
  ["website_contact_social_extractor", { url: "https://stripe.com" }, "GET", "/contacts/extract?url=https%3A%2F%2Fstripe.com"],
  ["sitemap_robots_seo_auditor", { url: "https://stripe.com" }, "GET", "/seo/audit?url=https%3A%2F%2Fstripe.com"],
  ["ssl_security_headers_auditor", { endpoint: "bulk", domains: ["stripe.com"] }, "POST", "/security/audit/bulk"],
  ["structured_data_schema_extractor", { url: "https://stripe.com" }, "GET", "/schema/extract?url=https%3A%2F%2Fstripe.com"],
  ["feed_parser", { endpoint: "aggregate", urls: ["https://hnrss.org/frontpage"] }, "POST", "/feeds/aggregate"],
  ["email_validator", { email: "user@gmail.com" }, "GET", "/email/v1/validate?email=user%40gmail.com"],
  ["whois_rdap_lookup", { domain: "stripe.com" }, "GET", "/whois/v1/lookup?domain=stripe.com"],
  ["redirect_chain_auditor", { url: "http://github.com" }, "GET", "/links/v1/trace?url=http%3A%2F%2Fgithub.com"],
  ["pdf_to_markdown", { url: "https://example.com/a.pdf" }, "GET", "/pdf/v1/extract?url=https%3A%2F%2Fexample.com%2Fa.pdf"],
  ["phone_number_validator", { endpoint: "regions" }, "GET", "/phone/v1/regions"],
  ["cleanpayload_usage", {}, "GET", "/v1/keys/usage"],
];
for (const [name, args, method, url] of calls) {
  seen.length = 0;
  const r = await c1.call(name, args);
  const hit = seen[0];
  check(
    r && !r.isError && hit && hit.method === method && hit.url === url && hit.key === "test-key",
    name + " " + JSON.stringify(args) + " -> " + method + " " + url + (hit ? " (got " + hit.method + " " + hit.url + ")" : " (no request)"),
  );
}
seen.length = 0;
await c1.call("email_validator", { endpoint: "bulk", emails: ["a@b.com"], check_dns: false });
check(seen[0]?.body === JSON.stringify({ emails: ["a@b.com"], check_dns: false }), "POST body carries JSON fields");

console.log("\n3. Error handling");
const missing = await c1.call("webpage_to_markdown", {});
check(missing.isError && /Missing required argument.*url/.test(missing.content[0].text), "missing required argument reported clearly");

for (const [status, re] of [[401, /rejected the API key/], [402, /quota exhausted/], [429, /retry after 30/]]) {
  mockStatus = status;
  const r = await c1.call("whois_rdap_lookup", { domain: "stripe.com" });
  check(r.isError && re.test(r.content[0].text), "HTTP " + status + " explained clearly");
}
mockStatus = 200;
c1.close();

const c2 = new McpClient({ CLEANPAYLOAD_API_KEY: "", CLEANPAYLOAD_API_BASE_URL: mockBase });
await c2.init();
const noKey = await c2.call("cleanpayload_usage", {});
check(noKey.isError && /CLEANPAYLOAD_API_KEY is not set/.test(noKey.content[0].text) && /cleanpayload\.com\/direct-api/.test(noKey.content[0].text), "missing CLEANPAYLOAD_API_KEY gives a clear message linking to cleanpayload.com/direct-api");
c2.close();

const c3 = new McpClient({ CLEANPAYLOAD_API_KEY: "k", CLEANPAYLOAD_API_BASE_URL: mockBase, CLEANPAYLOAD_ROUTE_PREFIXES: JSON.stringify({ sec_edgar_filings: "/edgar" }) });
await c3.init();
seen.length = 0;
await c3.call("sec_edgar_filings", { ticker: "AAPL" });
check(seen[0]?.url === "/edgar/v1/company?ticker=AAPL", "CLEANPAYLOAD_ROUTE_PREFIXES override works");
c3.close();

// 4. Coverage of every endpoint, validation, error guidance and version consistency.
console.log("\n4. Release metadata and stdio client (MCP SDK)");
{
  const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
  const { StdioClientTransport } = await import("@modelcontextprotocol/sdk/client/stdio.js");
  const { API_TOOLS, paramsOf } = await import("../lib/tools.js");
  const { DEFAULT_ROUTE_PREFIXES } = await import("../lib/routes.js");
  const { loadConfig, callApi } = await import("../lib/client.js");

  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const reg = JSON.parse(fs.readFileSync(path.join(root, "server.json"), "utf8"));
  check(init.result.serverInfo.version === pkg.version && reg.version === pkg.version && reg.packages[0].version === pkg.version, "server, package.json and server.json versions match (" + pkg.version + ")");
  check(/endpoint/.test(init.result.instructions || ""), "server instructions are present");
  for (const t of tools) {
    const a = t.annotations || {};
    const props = Object.values(t.inputSchema.properties);
    check(t.title && a.readOnlyHint === true && a.destructiveHint === false && a.idempotentHint === true && a.openWorldHint === true && props.every((p) => p.description), "annotations and parameter descriptions for " + t.name);
    check(t.description.length < 1200 && !JSON.stringify(t).includes("\u2014"), "description length and style for " + t.name);
  }

  const connect = async (key) => {
    const client = new Client({ name: "smoke-sdk", version: "1.0.0" });
    const env = { PATH: process.env.PATH, CLEANPAYLOAD_API_BASE_URL: mockBase };
    if (key) env.CLEANPAYLOAD_API_KEY = key;
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [entry], env, stderr: "ignore" }));
    await client.listTools();
    return client;
  };
  const withKey = await connect("test-key");
  const noKey = await connect("");
  const samples = { domain: "stripe.com", host: "stripe.com", url: "https://example.com", ticker: "AAPL", q: "apple", ip: "8.8.8.8", email: "a@example.com", phone: "+14155552671" };
  let ops = 0;
  for (const t of API_TOOLS) {
    for (const op of t.operations) {
      ops++;
      const args = { ...(op.example || {}) };
      if (!op.example && t.operations.length > 1) args.endpoint = op.key;
      for (const p of paramsOf(op)) {
        if ((p.required || op.oneOf?.[0] === p.name) && args[p.name] === undefined) args[p.name] = p.type === "string[]" ? [samples.domain] : samples[p.name];
      }
      if (op.example) {
        // The advertised example must be accepted verbatim.
        const bare = await withKey.callTool({ name: t.name, arguments: op.example });
        check(!bare.isError, "example for " + t.name + " works");
      }
      seen.length = 0;
      const r = await withKey.callTool({ name: t.name, arguments: args });
      const hit = seen[0];
      const good = !r.isError && hit && hit.method === op.method && hit.url.split("?")[0] === DEFAULT_ROUTE_PREFIXES[t.name] + op.path && hit.ua === "cleanpayload-mcp-server/" + pkg.version;
      const r0 = await noKey.callTool({ name: t.name, arguments: args });
      const err = r0.isError ? JSON.parse(r0.content[0].text) : {};
      check(good, t.name + ":" + op.key + " routes with the right User-Agent");
      check(err.code === "missing_api_key" && /direct-api/.test(err.get_api_key) && /playground/.test(err.free_playground), t.name + ":" + op.key + " explains a missing key");
    }
  }
  check(ops === 48, "every endpoint exercised (got " + ops + ")");

  const run = async (name, args) => {
    seen.length = 0;
    try {
      const r = await withKey.callTool({ name, arguments: args });
      return { isError: !!r.isError, text: r.content[0].text, hit: seen[0] };
    } catch (e) {
      return { isError: true, text: String(e.message), hit: seen[0] };
    }
  };

  console.log("\n5. Validation and endpoint inference");
  const bad = [
    ["feed_parser", { url: "https://a.com/rss", limit: 300 }, /1-200/],
    ["feed_parser", { endpoint: "aggregate", urls: ["https://a.com/rss"], limit: 501 }, /out of range/],
    ["feed_parser", { endpoint: "nope", url: "https://a.com" }, /parse, discover, aggregate/],
    ["sec_edgar_filings", {}, /ticker or cik/],
    ["sec_edgar_filings", { endpoint: "filings" }, /"endpoint":"filings"/],
    ["sec_edgar_filings", { endpoint: "search", q: "a", limit: 60 }, /1-50/],
    ["sec_edgar_filings", { ticker: "apple inc incorporated usa" }, /"search"/],
    ["sec_edgar_filings", { cik: "AAPL" }, /numeric SEC CIK/],
    ["ip_geolocation_threat_intel", { ip: "example.com" }, /domain_email_health/],
    ["ip_geolocation_threat_intel", { endpoint: "asn", asn: "google" }, /AS15169/],
    ["webpage_to_markdown", { endpoint: "chunks", url: "https://a.com", chunk_size: 200 }, /between 0 and 100/],
    ["domain_email_health", { endpoint: "ssl", host: "a.com", port: 80 }, /8443/],
    ["domain_email_health", { endpoint: "dns", domain: "a.com", types: "A,SRV" }, /SRV/],
    ["domain_email_health", { endpoint: "bulk", domains: ["a.com"], checks: ["tls"] }, /Allowed values/],
    ["pdf_to_markdown", { url: "/tmp/a.pdf" }, /local file path/],
    ["pdf_to_markdown", { url: "file:///tmp/a.pdf" }, /http or https/],
    ["pdf_to_markdown", {}, /missing required argument/],
    ["pdf_to_markdown", { url: "https://a.com/a.pdf", max_pages: "5" }, /expected an integer/],
    ["redirect_chain_auditor", { endpoint: "audit", url: "https://a.com", max_links: 26 }, /1-25/],
    ["email_validator", { endpoint: "bulk", emails: Array(51).fill("a@b.com") }, /at most 50/],
    ["email_validator", { endpoint: "bulk", email: "a@b.com" }, /Did you mean endpoint "validate"/],
    ["email_validator", { endpoint: "bulk", emails: "a@b.com" }, /array of strings/],
    ["whois_rdap_lookup", { domain: "   " }, /Missing required argument/],
    ["sec_edgar_filings", { endpoint: "financials", ticker: "AAPL", period: "monthly" }, /invalid option/],
  ];
  for (const [name, args, re] of bad) {
    const r = await run(name, args);
    check(r.isError && !r.hit && re.test(r.text), name + " rejects " + JSON.stringify(args).slice(0, 70) + (r.isError && re.test(r.text) ? "" : " -> " + r.text));
  }
  const good = [
    ["feed_parser", { endpoint: "aggregate", urls: ["https://a.com/rss"], limit: 500 }, "/feeds/aggregate"],
    ["sec_edgar_filings", { endpoint: "filings", cik: "CIK0000320193", limit: 100 }, "/sec/v1/filings"],
    ["sec_edgar_filings", { q: "apple" }, "/sec/v1/search"],
    ["ip_geolocation_threat_intel", { asn: "AS15169" }, "/ip/v1/asn"],
    ["ip_geolocation_threat_intel", { ips: ["1.1.1.1"] }, "/ip/v1/bulk"],
    ["ip_geolocation_threat_intel", {}, "/ip/v1/lookup"],
    ["ip_geolocation_threat_intel", { ip: "[2606:4700:4700::1111]" }, "/ip/v1/lookup"],
    ["email_validator", { emails: ["a@b.com"] }, "/email/v1/bulk"],
    ["email_validator", { email: "definitely not an email" }, "/email/v1/validate"],
    ["domain_email_health", { host: "a.com" }, "/v1/ssl"],
    ["webpage_to_markdown", { url: "example.com:443/x" }, "/reader/v1/markdown"],
    ["webpage_to_markdown", { endpoint: "bulk", urls: ["https://a.com"], chunk_size: 200 }, "/reader/v1/bulk"],
  ];
  for (const [name, args, p] of good) {
    const r = await run(name, args);
    check(!r.isError && r.hit?.url.split("?")[0] === p, name + " accepts " + JSON.stringify(args));
  }
  let r = await run("phone_number_validator", { endpoint: "bulk", numbers: ["020 7946 0958"], region: "GB" });
  check(JSON.parse(r.hit.body).default_region === "GB", "phone region carries over to default_region");
  r = await run("pdf_to_markdown", { url: "https://a.com/a.pdf", password: "pw" });
  check(r.hit.method === "POST" && !r.hit.url.includes("pw") && JSON.parse(r.hit.body).password === "pw", "PDF password is kept out of the URL");

  console.log("\n6. API error guidance");
  const errs = [
    [402, { error: "quota_exceeded" }, /quota exhausted.*playground/],
    [402, { error: "subscription_inactive" }, /subscription is not active/],
    [404, { error: "company_not_found" }, /endpoint "search"/],
    [422, { error: "not_a_feed" }, /endpoint "discover"/],
    [422, { detail: { error: "invalid_request" } }, /Fix the arguments/],
    [429, { detail: "Too many requests" }, /retry after 30 seconds/],
    [503, { error: "x" }, /cleanpayload.com\/status/],
    [500, "<html>oops</html>", /^(?!.*oops)[\s\S]*HTTP 500/],
  ];
  for (const [status, b, re] of errs) {
    mockStatus = status;
    mockBody = b;
    const res = await run("whois_rdap_lookup", { domain: "a.com" });
    check(res.isError && re.test(res.text), "HTTP " + status + " guidance: " + res.text.split("\n")[0].slice(0, 60));
  }
  mockStatus = 200;
  mockBody = null;
  const placeholder = await callApi(loadConfig({ CLEANPAYLOAD_API_KEY: "your-cleanpayload-api-key" }), "GET", "/v1/keys/usage");
  check(!placeholder.ok && /placeholder/.test(placeholder.text), "placeholder key is caught");
  const badBase = await callApi({ apiKey: "k", baseUrl: "nope", timeoutMs: 1000 }, "GET", "/x");
  check(!badBase.ok && /CLEANPAYLOAD_API_BASE_URL/.test(badBase.text), "invalid base URL is explained");
  mockDelay = 300;
  const slow = await callApi({ apiKey: "k", baseUrl: mockBase, timeoutMs: 50 }, "GET", "/x");
  mockDelay = 0;
  check(!slow.ok && /timed out/.test(slow.text) && /CLEANPAYLOAD_TIMEOUT_MS/.test(slow.text), "timeout is explained");

  await withKey.close();
  await noKey.close();
}

mock.close();
console.log("\n" + (failures ? failures + " check(s) FAILED" : "All smoke checks passed"));
process.exit(failures ? 1 : 0);
