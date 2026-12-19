import { query, toSnake, type Bytes, type Created, type Http } from "./shared.js";

export type PostType = "TEXT" | "MEDIA" | "POLL" | "AMA" | "LINK";

export interface CreateMicropostRequest {
  body: string;
  /** Needed on a post, left out on a comment. */
  title?: string;
  /** Defaults to TEXT. */
  postType?: PostType;
  communityName?: string;
  /** The post this comments on. */
  parentMicropostPublicId?: string;
  /** The comment this responds to, sent together with the post's id. */
  parentMicropostCommentPublicId?: string;
  /** Left out, comments are on. */
  allowComments?: boolean;
  isAiGenerated?: boolean;
  isPromotion?: boolean;
  /** Up to three keys from the fixed tag list in the API guide. */
  tags?: string[];
  /** The address of a LINK post. */
  externalLink?: string;
  /** Two to six options of a POLL post. */
  pollOptions?: string[];
  pollMultiple?: boolean;
  pollDurationHours?: number;
  /** RFC 3339 start time of an AMA post. Left out, it starts now. */
  amaStartsAt?: string;
  amaDurationHours?: number;
  /** The image or video of a MEDIA post. */
  file?: { data: Bytes; name?: string; type?: string };
}

export class MicropostResource {
  constructor(private readonly http: Http) {}

  /** Creates a post, a comment or a nested response. */
  async create(request: CreateMicropostRequest): Promise<Created> {
    const { file, ...fields } = request;
    const form = new FormData();
    for (const [key, value] of Object.entries(toSnake({ ...fields, postType: fields.postType ?? "TEXT" }))) {
      form.set(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
    }
    if (file) {
      const blob = file.data instanceof Blob ? file.data : new Blob([file.data as BlobPart], { type: file.type ?? "application/octet-stream" });
      form.set("file", blob, file.name ?? "file");
    }
    return this.http.send("POST", "/api/v1/client/micropost", form);
  }

  /** Deletes a post or a comment you own. */
  async delete(publicId: string): Promise<void> {
    await this.http.send("DELETE", `/api/v1/client/micropost${query({ publicId })}`);
  }

  /** Votes, or takes your vote back when you already voted. */
  async vote(publicId: string): Promise<{ userVoted: boolean }> {
    return this.http.send("PATCH", `/api/v1/client/micropost/vote${query({ publicId })}`);
  }
}
