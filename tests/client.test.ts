import test from "node:test";
import assert from "node:assert/strict";
import { Medverse, MedverseApiError, createClient } from "../src/index.js";
import { withMock } from "./helpers.js";

test("a token is needed", () => {
  assert.throws(() => createClient({ apiToken: "" }));
});

test("errors carry the status, the detail and the body", async () => {
  await withMock(402, { detail: "An active paid membership is required" }, async (c) => {
    await assert.rejects(c.account.me(), (e: unknown) =>
      e instanceof MedverseApiError && e.status === 402 && e.detail === "An active paid membership is required" && e.message === e.detail);
  });
});

test("account: me, communities and revoke", async () => {
  await withMock(200, { username: "someone" }, async (c, seen) => {
    assert.equal((await c.account.me()).username, "someone");
    assert.deepEqual([seen[0].method, seen[0].url, seen[0].token], ["GET", "/api/v1/client/me", "test-token"]);
  });
  await withMock(200, { list: [{ name: "founders", total_members: 3 }], total_list: 1, total_pages: 1 }, async (c, seen) => {
    const page = await c.account.communities({ limit: 5 });
    assert.equal(page.list[0].totalMembers, 3);
    assert.equal(page.totalList, 1);
    assert.equal(seen[0].url, "/api/v1/client/community/list?limit=5");
  });
  await withMock(204, null, async (c, seen) => {
    await c.account.revokeToken();
    assert.deepEqual([seen[0].method, seen[0].url], ["DELETE", "/api/v1/client/api-token"]);
  });
});

test("live smoke test, read only", { skip: !process.env.MEDVERSE_TEST_TOKEN }, async () => {
  assert.ok((await new Medverse({ apiToken: process.env.MEDVERSE_TEST_TOKEN! }).account.me()).username);
});
