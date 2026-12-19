import test from "node:test";
import assert from "node:assert/strict";
import { ID, field, withMock } from "./helpers.js";

test("create sends a form and leaves out what is not set", async () => {
  await withMock(201, { public_id: "p1", link: "/post/p1" }, async (c, seen) => {
    const post = await c.micropost.create({ title: "Hello", body: "First post", tags: ["product", "ai"], isPromotion: true });
    assert.deepEqual(post, { publicId: "p1", link: "/post/p1" });
    assert.deepEqual([seen[0].method, seen[0].url, seen[0].token], ["POST", "/api/v1/client/micropost", "test-token"]);
    assert.ok(seen[0].type.startsWith("multipart/form-data; boundary="));
    assert.equal(field(seen[0].body, "title"), "Hello");
    assert.equal(field(seen[0].body, "post_type"), "TEXT");
    assert.equal(field(seen[0].body, "tags"), '["product","ai"]');
    assert.equal(field(seen[0].body, "is_promotion"), "true");
    assert.equal(field(seen[0].body, "allow_comments"), undefined);
  });
});

test("create sends a file and the parent ids", async () => {
  await withMock(201, { public_id: "p2", link: "/post/p2" }, async (c, seen) => {
    await c.micropost.create({
      body: "Nice", postType: "MEDIA", parentMicropostPublicId: "p1", parentMicropostCommentPublicId: "c1",
      file: { data: new TextEncoder().encode("abc"), name: "a.png", type: "image/png" },
    });
    assert.equal(field(seen[0].body, "parent_micropost_public_id"), "p1");
    assert.equal(field(seen[0].body, "parent_micropost_comment_public_id"), "c1");
    assert.equal(field(seen[0].body, "file"), "abc");
    assert.ok(seen[0].body.includes('filename="a.png"'));
  });
});

test("delete and vote name the post in the query", async () => {
  await withMock(204, null, async (c, seen) => {
    await c.micropost.delete("a b");
    assert.deepEqual([seen[0].method, seen[0].url, seen[0].body], ["DELETE", "/api/v1/client/micropost?public_id=a+b", ""]);
  });
  await withMock(200, { user_voted: true }, async (c, seen) => {
    assert.equal((await c.micropost.vote(ID)).userVoted, true);
    assert.deepEqual([seen[0].method, seen[0].url], ["PATCH", `/api/v1/client/micropost/vote?public_id=${ID}`]);
  });
});

test("chat sends a group message", async () => {
  await withMock(201, { public_id: "m1", link: "/chat/thread/7" }, async (c, seen) => {
    assert.equal((await c.chat.sendMessage("7", "Hello")).link, "/chat/thread/7");
    assert.equal(seen[0].url, "/api/v1/client/chat/thread/message");
    assert.deepEqual(JSON.parse(seen[0].body), { thread_public_id: "7", message: "Hello" });
  });
});
