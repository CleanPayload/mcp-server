import { type ApiToolDef, type OperationDef } from "./tools.js";
export type Args = Record<string, unknown>;
/**
 * Pick the endpoint for a call. An explicit 'endpoint' always wins. Without one, switch away from
 * the default only when the arguments clearly belong to a single other endpoint, for example
 * 'urls' without 'url' means "bulk".
 */
export declare function selectOperation(tool: ApiToolDef, args: Args): OperationDef | undefined;
export interface Prepared {
    query: Args;
    body: Args;
    error?: string;
}
/** Split arguments for one endpoint and validate them before spending a request. */
export declare function prepareCall(tool: ApiToolDef, op: OperationDef, input: Args, route: string, strictFormats: boolean): Prepared;
