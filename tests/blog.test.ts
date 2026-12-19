import test from "node:test";
import assert from "node:assert/strict";
import { ID, withMock } from "./helpers.js";

const published = { id: ID, title: "T", slug: "t", body: "", category: "GUIDE", is_featured: false, published_at: "2026-12-01T00:00:00", author: null, vote_count: 2 };

test("published articles are listed and read by slug", async () => {
  await withMock(200, { list: [published], total_list: 1, total_pages: 1 }, async (c, seen) => {
    const page = await c.blog.list({ category: "GUIDE", language: "EN", limit: 5 });
    assert.equal(page.list[0].voteCount, 2);
    assert.equal(seen[0].url, "/api/v1/client/admin/blog/list?category=GUIDE&language=EN&limit=5");
  });
  await withMock(200, null, async (c, seen) => {
    assert.equal(await c.blog.get("none"), null);
    assert.equal(seen[0].url, "/api/v1/client/admin/blog?slug=none");
  });
});
