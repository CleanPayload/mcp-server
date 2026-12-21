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
const mock = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    seen.push({ method: req.method, url: req.url, key: req.headers["x-api-key"], body });
    res.writeHead(mockStatus, { "content-type": "application/json", ...(mockStatus === 429 ? { "retry-after": "30" } : {}) });
    res.end(JSON.stringify({ mock: true, path: req.url, status: mockStatus }));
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

mock.close();
console.log("\n" + (failures ? failures + " check(s) FAILED" : "All smoke checks passed"));
process.exit(failures ? 1 : 0);
