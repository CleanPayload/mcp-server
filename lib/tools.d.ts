import { z } from "zod";
export type ParamType = "string" | "boolean" | "integer" | "string[]" | "enum";
export interface ParamDef {
    name: string;
    type: ParamType;
    description: string;
    required?: boolean;
    enum?: string[];
    /** Integers: value bounds. Arrays: number of items. Strings: max is the character limit. */
    min?: number;
    max?: number;
    /** Allowed values. Checked at call time so the JSON schema shape stays backward compatible. */
    allowed?: (string | number)[];
}
export interface OperationDef {
    /** Value of the tool's 'endpoint' argument that selects this operation. */
    key: string;
    method: "GET" | "POST";
    /** Path on the API itself (before the route prefix is added). */
    path: string;
    description: string;
    /** Example arguments, shown for the tool's default endpoint. */
    example?: Record<string, unknown>;
    /** At least one of these arguments must be given. */
    oneOf?: string[];
    query?: ParamDef[];
    body?: ParamDef[];
}
export interface ApiToolDef {
    name: string;
    title: string;
    description: string;
    /** Descriptions for parameters whose meaning or limits differ between endpoints. */
    merged?: Record<string, string>;
    operations: OperationDef[];
}
export declare const API_TOOLS: ApiToolDef[];
export declare function paramsOf(op: OperationDef): ParamDef[];
/** Parameters that every endpoint of the tool needs, so they can be declared required in the schema. */
export declare function alwaysRequiredParams(tool: ApiToolDef): Set<string>;
/** Build the zod input shape for a tool: an 'endpoint' selector plus the union of all operation parameters. */
export declare function buildInputShape(tool: ApiToolDef, prefix?: string): Record<string, z.ZodTypeAny>;
export declare function describeTool(tool: ApiToolDef, _prefix: string): string;
