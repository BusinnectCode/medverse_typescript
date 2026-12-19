import { query, type Http, type Language, type Page, type PageOptions } from "./shared.js";

export type BlogCategory = "CLINICAL" | "RESEARCH" | "POLICY" | "LIFESTYLE" | "GUIDE" | "OTHER";

/** A published article, as any reader sees it. */
export interface PublishedBlog {
  id: string | null;
  title: string;
  slug: string;
  /** Markdown. Empty in a list. */
  body: string;
  category: BlogCategory;
  summary: string;
  cover: string | null;
  isFeatured: boolean;
  isUnlisted: boolean;
  language: Language | null;
  publishedAt: string;
  updatedAt: string | null;
  voteCount: number;
  author: { username: string; userProfession: string | null; businessName: string | null; profileImage: string | null; isVerified: boolean } | null;
}

export interface ListBlogRequest extends PageOptions {
  title?: string;
  category?: BlogCategory;
  language?: Language;
}

export class BlogResource {
  constructor(private readonly http: Http) {}

  /** Lists published articles. */
  async list(options: ListBlogRequest = {}): Promise<Page<PublishedBlog>> {
    return this.http.send("GET", `/api/v1/client/admin/blog/list${query(options)}`);
  }

  /** Reads one published article, or null when there is none with this slug. */
  async get(slug: string): Promise<PublishedBlog | null> {
    return this.http.send("GET", `/api/v1/client/admin/blog${query({ slug })}`);
  }
}
