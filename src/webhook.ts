import { query, type Http } from "./shared.js";

export type WebhookEventType =
  | "POST_CREATED" | "COMMENT_CREATED" | "COMMENT_REPLY" | "POST_REACTION" | "COMMENT_REACTION" | "USER_MENTIONED" | "POST_SHARED";

export interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  eventTypes: WebhookEventType[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

/** The signing secret is only in the answers of create and rotateSecret. Store it at once. */
export interface WebhookEndpointWithSecret extends WebhookEndpoint {
  secret: string;
}

export interface WebhookDelivery {
  id: string;
  endpointId: string;
  eventId: string;
  eventType: WebhookEventType;
  /** The JSON body that was sent, with its field names unchanged. */
  payload: Record<string, unknown>;
  responseStatusCode: number | null;
  responseBody: string | null;
  attemptCount: number;
  dispatchedAt: string;
  succeededAt: string | null;
  failedAt: string | null;
  lastError: string | null;
}

export interface CreateWebhookRequest {
  name: string;
  url: string;
  eventTypes: WebhookEventType[];
  /** Defaults to true. */
  isActive?: boolean;
}

const PATH = "/api/v1/client/outbound-webhooks";
const one = (id: string) => `${PATH}/${encodeURIComponent(id)}`;

export class WebhookResource {
  constructor(private readonly http: Http) {}

  async list(): Promise<WebhookEndpoint[]> {
    return this.http.send("GET", PATH);
  }

  async create(request: CreateWebhookRequest): Promise<WebhookEndpointWithSecret> {
    return this.http.send("POST", PATH, request);
  }

  async get(id: string): Promise<WebhookEndpoint> {
    return this.http.send("GET", one(id));
  }

  /** Changes only the fields you send. */
  async update(id: string, changes: Partial<CreateWebhookRequest>): Promise<WebhookEndpoint> {
    return this.http.send("PATCH", one(id), changes);
  }

  async delete(id: string): Promise<void> {
    await this.http.send("DELETE", one(id));
  }

  async deliveries(id: string, options: { limit?: number; offset?: number } = {}): Promise<WebhookDelivery[]> {
    return (await this.http.send("GET", `${one(id)}/deliveries${query(options)}`)).list;
  }

  /** Makes a new signing secret. The old one stops working. */
  async rotateSecret(id: string): Promise<WebhookEndpointWithSecret> {
    return this.http.send("POST", `${one(id)}/rotate-secret`);
  }
}
