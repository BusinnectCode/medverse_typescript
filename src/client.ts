import { AccountResource } from "./account.js";
import { BlogResource } from "./blog.js";
import { ChatResource } from "./chat.js";
import { MicropostResource } from "./micropost.js";
import { DEFAULT_BASE_URL, Http, type FetchLike } from "./shared.js";
import { WebhookResource } from "./webhook.js";

export interface MedverseConfig {
  apiToken: string;
  baseUrl?: string;
  fetch?: FetchLike;
}

/** For the server side. Keep the token in an environment variable, never in browser code. */
export class Medverse {
  readonly account: AccountResource;
  readonly blog: BlogResource;
  readonly chat: ChatResource;
  readonly micropost: MicropostResource;
  readonly webhook: WebhookResource;

  constructor(config: MedverseConfig) {
    if (!config || !config.apiToken) throw new Error("Medverse needs an apiToken");
    const base = (config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    const http = new Http(config.apiToken, base, config.fetch ?? ((...a) => fetch(...a)));
    this.account = new AccountResource(http);
    this.blog = new BlogResource(http);
    this.chat = new ChatResource(http);
    this.micropost = new MicropostResource(http);
    this.webhook = new WebhookResource(http);
  }
}

/** Creates a client in the same style as the other SDKs. Use it on a server; the token stays there. */
export function createClient(config: MedverseConfig): Medverse {
  return new Medverse(config);
}
