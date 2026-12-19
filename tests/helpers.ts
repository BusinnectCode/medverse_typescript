import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createClient, type Medverse } from "../src/index.js";

export const ID = "11111111-2222-3333-4444-555555555555";

export interface Seen {
  method: string;
  url: string;
  token: string | undefined;
  type: string;
  body: string;
}

/** A local server that answers every call with a fixed status and body and records what it saw. */
export async function withMock(status: number, body: unknown, run: (client: Medverse, seen: Seen[]) => Promise<void>): Promise<void> {
  const seen: Seen[] = [];
  const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      seen.push({
        method: req.method ?? "", url: req.url ?? "", token: req.headers["user-api-token"] as string | undefined,
        type: req.headers["content-type"] ?? "", body: Buffer.concat(chunks).toString("utf8"),
      });
      res.writeHead(status, { "Content-Type": "application/json", Connection: "close" });
      res.end(status === 204 ? undefined : JSON.stringify(body));
    });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  try {
    const { port } = server.address() as AddressInfo;
    await run(createClient({ apiToken: "test-token", baseUrl: `http://127.0.0.1:${port}/` }), seen);
  } finally {
    await new Promise((ok) => server.close(ok));
  }
}

/** Reads one field of a multipart body. */
export function field(body: string, name: string): string | undefined {
  return new RegExp(`name="${name}"[^\\r]*\\r\\n(?:[^\\r]+\\r\\n)*\\r\\n([\\s\\S]*?)\\r\\n--`).exec(body)?.[1];
}
