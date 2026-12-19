import test from "node:test";
import assert from "node:assert/strict";
import { ID, withMock } from "./helpers.js";

const PATH = "/api/v1/client/outbound-webhooks";
const row = { id: ID, name: "n", url: "https://x.test", event_types: ["COMMENT_CREATED"], is_active: true };

test("list, create, get, update, delete", async () => {
  await withMock(200, [row], async (c, seen) => {
    assert.deepEqual((await c.webhook.list())[0].eventTypes, ["COMMENT_CREATED"]);
    assert.equal(seen[0].url, PATH);
  });
  await withMock(201, { ...row, secret: "s" }, async (c, seen) => {
    assert.equal((await c.webhook.create({ name: "n", url: "https://x.test", eventTypes: ["COMMENT_CREATED"] })).secret, "s");
    assert.deepEqual(JSON.parse(seen[0].body), { name: "n", url: "https://x.test", event_types: ["COMMENT_CREATED"] });
  });
  await withMock(200, row, async (c, seen) => {
    assert.equal((await c.webhook.get(ID)).id, ID);
    await c.webhook.update(ID, { isActive: false });
    assert.deepEqual([seen[1].method, seen[1].url, seen[1].body], ["PATCH", `${PATH}/${ID}`, '{"is_active":false}']);
  });
  await withMock(204, null, async (c, seen) => {
    await c.webhook.delete(ID);
    assert.deepEqual([seen[0].method, seen[0].url], ["DELETE", `${PATH}/${ID}`]);
  });
});

test("deliveries keep the payload as sent, and the secret rotates", async () => {
  await withMock(200, { list: [{ id: "d", event_type: "COMMENT_CREATED", payload: { event_id: "e" }, attempt_count: 1 }] }, async (c, seen) => {
    const [d] = await c.webhook.deliveries(ID, { limit: 10 });
    assert.equal(d.attemptCount, 1);
    assert.deepEqual(d.payload, { event_id: "e" });
    assert.equal(seen[0].url, `${PATH}/${ID}/deliveries?limit=10`);
  });
  await withMock(200, { ...row, secret: "new" }, async (c, seen) => {
    assert.equal((await c.webhook.rotateSecret(ID)).secret, "new");
    assert.deepEqual([seen[0].method, seen[0].url], ["POST", `${PATH}/${ID}/rotate-secret`]);
  });
});
