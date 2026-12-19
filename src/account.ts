import { query, type Http, type Page, type PageOptions } from "./shared.js";

export interface Community {
  id: string | null;
  name: string;
  displayName: string | null;
  description: string | null;
  image: string | null;
  /** The profession the community is for, such as PHARMACIST. */
  profession: string | null;
  isPrivate: boolean;
  userIsOwner: boolean;
  totalMembers: number;
  /** Who may start a post: every member, or the owner and moderators only. */
  postPolicy: "MEMBERS" | "MODERATORS";
  /** The tags a post may carry there. Empty means every tag. */
  allowedTags: string[];
  createdAt: string;
}

export class AccountResource {
  constructor(private readonly http: Http) {}

  /** The username the token belongs to. */
  async me(): Promise<{ username: string }> {
    return this.http.send("GET", "/api/v1/client/me");
  }

  /** The communities you are a member of. */
  async communities(options: PageOptions = {}): Promise<Page<Community>> {
    return this.http.send("GET", `/api/v1/client/community/list${query(options)}`);
  }

  /** Revokes the token this client uses. Every later call answers 401. */
  async revokeToken(): Promise<void> {
    await this.http.send("DELETE", "/api/v1/client/api-token");
  }
}
