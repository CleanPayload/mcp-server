import { z } from "zod";
export type ParamType = "string" | "boolean" | "integer" | "string[]" | "enum";
export interface ParamDef {
    name: string;
    type: ParamType;
    description: string;
    required?: boolean;
    enum?: string[];
    min?: number;
    max?: number;
}
export interface OperationDef {
    /** Value of the tool's `endpoint` argument that selects this operation. */
    key: string;
    method: "GET" | "POST";
    /** Path on the API itself (before the route prefix is added). */
    path: string;
    description: string;
    query?: ParamDef[];
    body?: ParamDef[];
}
export interface ApiToolDef {
    name: string;
    title: string;
    description: string;
    operations: OperationDef[];
}
export declare const API_TOOLS: ApiToolDef[];
/** Build the zod input shape for a tool: an `endpoint` selector plus the union of all operation parameters. */
export declare function buildInputShape(tool: ApiToolDef): Record<string, z.ZodTypeAny>;
export declare function describeTool(tool: ApiToolDef, prefix: string): string;
