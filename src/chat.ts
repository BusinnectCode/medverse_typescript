import type { Created, Http } from "./shared.js";

export class ChatResource {
  constructor(private readonly http: Http) {}

  /** Sends a text message as you to a group you belong to. The id is the one in its address, /chat/thread/{id}. */
  async sendMessage(threadPublicId: string, message: string): Promise<Created> {
    return this.http.send("POST", "/api/v1/client/chat/thread/message", { threadPublicId, message });
  }
}
