#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { callApi, loadConfig, VERSION } from "./client.js";
import { loadRoutePrefixes, USAGE_PATH } from "./routes.js";
import { API_TOOLS, buildInputShape, describeTool } from "./tools.js";
function pick(op, args) {
    const query = {};
    const body = {};
    const missing = [];
    for (const p of op.query ?? []) {
        const v = args[p.name];
        if (v === undefined || v === null || v === "") {
            if (p.required)
                missing.push(p.name);
        }
        else
            query[p.name] = v;
    }
    for (const p of op.body ?? []) {
        const v = args[p.name];
        if (v === undefined || v === null || (Array.isArray(v) && v.length === 0)) {
            if (p.required)
                missing.push(p.name);
        }
        else
            body[p.name] = v;
    }
    return { query, body, missing };
}
export function createServer(env = process.env) {
    const cfg = loadConfig(env);
    const prefixes = loadRoutePrefixes(env);
    const server = new McpServer({ name: "cleanpayload-mcp-server", version: VERSION }, {
        instructions: "CleanPayload gives one Direct All-Access API key access to 15 structured web-data and developer APIs. " +
            "Each API is one tool; use the tool's 'endpoint' argument to choose among its endpoints. " +
            "Use cleanpayload_usage to check remaining quota.",
    });
    for (const tool of API_TOOLS) {
        const prefix = prefixes[tool.name] ?? "";
        server.registerTool(tool.name, {
            title: tool.title,
            description: describeTool(tool, prefix),
            inputSchema: buildInputShape(tool, prefix),
            annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
        }, async (args) => {
            const wanted = typeof args.endpoint === "string" ? args.endpoint : tool.operations[0].key;
            const op = tool.operations.find((o) => o.key === wanted);
            if (!op) {
                return {
                    isError: true,
                    content: [{ type: "text", text: `Unknown endpoint "${wanted}". Choose one of: ${tool.operations.map((o) => o.key).join(", ")}.` }],
                };
            }
            const { query, body, missing } = pick(op, args);
            if (missing.length) {
                return {
                    isError: true,
                    content: [{
                            type: "text",
                            text: `Missing required argument${missing.length > 1 ? "s" : ""} for endpoint "${op.key}" (${op.method} ${prefix}${op.path}): ${missing.join(", ")}.`,
                        }],
                };
            }
            const result = await callApi(cfg, op.method, prefix + op.path, query, op.method === "POST" ? body : undefined);
            return { isError: !result.ok, content: [{ type: "text", text: result.text }] };
        });
    }
    server.registerTool("cleanpayload_usage", {
        title: "CleanPayload API Key Usage",
        description: "CleanPayload API Key Usage: check the current Direct All-Access API key's plan, quota, requests used and remaining quota (GET /v1/keys/usage). Use this only for API key quota and usage. Do not use it to look up domains, URLs, IPs, or other web data; use the matching CleanPayload tool instead.",
        inputSchema: {},
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async () => {
        const result = await callApi(cfg, "GET", USAGE_PATH);
        return { isError: !result.ok, content: [{ type: "text", text: result.text }] };
    });
    return server;
}
async function main() {
    const server = createServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    if (!process.env.CLEANPAYLOAD_API_KEY) {
        // stdout is reserved for MCP messages; log the hint to stderr.
        console.error("cleanpayload-mcp-server: CLEANPAYLOAD_API_KEY is not set. Get a key at https://cleanpayload.com/direct-api");
    }
}
main().catch((err) => {
    console.error("cleanpayload-mcp-server failed to start:", err instanceof Error ? err.message : err);
    process.exit(1);
});
