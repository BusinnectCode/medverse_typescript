/** Types, the error and the helpers every part shares. */

export const DEFAULT_BASE_URL = "https://api.medverse.com";

export type FetchLike = typeof fetch;
export type Bytes = Blob | ArrayBuffer | Uint8Array;

/** The language codes the API knows. */
export type Language =
  | "EN" | "ES" | "PT" | "KO" | "AR" | "DE" | "FA" | "FR" | "HI" | "ID" | "IT" | "JA" | "MN"
  | "MS" | "NL" | "PL" | "RU" | "TH" | "TL" | "TR" | "UR" | "VI" | "ZH" | "ZH_HK" | "ZH_TW";

/** A public id and a link, the answer to a new post or a sent message. */
export interface Created {
  publicId: string;
  link: string;
}

export interface Page<T> {
  list: T[];
  totalList: number;
  totalPages: number;
}

export interface PageOptions {
  skip?: number;
  limit?: number;
}

/** Every non-success answer throws this, with the HTTP status and the parsed response body. */
export class MedverseApiError extends Error {
  constructor(message: string, readonly status: number, readonly body: unknown = null) {
    super(message);
    this.name = "MedverseApiError";
  }
  /** The server's `detail` field, when it sent one. */
  get detail(): string | undefined {
    const detail = this.body && typeof this.body === "object" ? (this.body as { detail?: unknown }).detail : undefined;
    return typeof detail === "string" ? detail : undefined;
  }
}

/** The API speaks snake_case and this client camelCase. A webhook payload is the receiver's own data, so it stays as sent. */
export function toCamel(value: any): any {
  if (Array.isArray(value)) return value.map(toCamel);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [k.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase()), k === "payload" ? v : toCamel(v)]),
  );
}

export function toSnake(value: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => [k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`), v]),
  );
}

/** Builds a query string from the values that are set. */
export function query(values: object): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(toSnake(values))) q.set(k, String(v));
  const text = q.toString();
  return text ? `?${text}` : "";
}

/** Sends the requests. Every resource uses the same one. */
export class Http {
  constructor(private readonly token: string, private readonly base: string, private readonly fetchFn: FetchLike) {}

  async send(method: string, path: string, body?: FormData | object): Promise<any> {
    const headers: Record<string, string> = { "USER-API-TOKEN": this.token };
    let payload: BodyInit | undefined;
    if (body instanceof FormData) payload = body;
    else if (body) {
      headers["Content-Type"] = "application/json";
      payload = JSON.stringify(toSnake(body));
    }
    const res = await this.fetchFn(`${this.base}${path}`, { method, headers, body: payload });
    const text = await res.text();
    let parsed: any = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }
    if (!res.ok) {
      const detail = parsed && typeof parsed.detail === "string" ? parsed.detail : undefined;
      throw new MedverseApiError(detail ?? `Request failed with ${res.status}`, res.status, parsed);
    }
    return toCamel(parsed);
  }
}
