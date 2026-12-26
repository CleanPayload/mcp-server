export declare const DEFAULT_BASE_URL = "https://api.cleanpayload.com";
export declare const DIRECT_API_URL = "https://cleanpayload.com/direct-api";
export declare const VERSION = "1.0.4";
export interface ClientConfig {
    apiKey?: string;
    baseUrl: string;
    timeoutMs: number;
}
export declare function loadConfig(env?: NodeJS.ProcessEnv): ClientConfig;
export interface ApiResult {
    ok: boolean;
    status?: number;
    text: string;
}
export declare function callApi(cfg: ClientConfig, method: "GET" | "POST", path: string, query?: Record<string, unknown>, body?: Record<string, unknown>): Promise<ApiResult>;
