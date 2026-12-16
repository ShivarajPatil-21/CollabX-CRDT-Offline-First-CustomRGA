import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Rga, opIdOf, type Op } from "@collabx/crdt";
import { DocumentClient } from "./documentClient";
import type { OutboxRecord } from "./db";

const stored = new Map<string, OutboxRecord>();

vi.mock("./db", () => ({
  getOrCreateReplica: async () => ({ docId: "d", replicaId: "me", name: "n", color: "c" }),
  loadDocumentRecord: async () => undefined,
  saveDocumentRecord: async () => {},
  listOutbox: async () => [...stored.values()],
  addToOutbox: async (record: OutboxRecord) => void stored.set(record.opId, record),
  removeFromOutbox: async (_docId: string, key: string) => void stored.delete(key),
}));

class FakeSocket {
  static OPEN = 1;
  static last: FakeSocket;
  readyState = 1;
  sent: { type: string; ops?: Op[] }[] = [];
  private readonly handlers = new Map<string, (event: unknown) => void>();
  constructor() {
    FakeSocket.last = this;
  }
  addEventListener(type: string, handler: (event: unknown) => void) {
    this.handlers.set(type, handler);
  }
  emit(type: string, data?: unknown) {
    this.handlers.get(type)?.({ data: JSON.stringify(data) });
  }
  send(raw: string) {
    this.sent.push(JSON.parse(raw));
  }
  close() {}
  sentOps(): Op[] {
    return this.sent.flatMap((m) => (m.type === "op" ? m.ops! : []));
  }
}

async function start() {
  const client = new DocumentClient("d", "ws://test");
  await new Promise((resolve) => setTimeout(resolve, 0));
  return client;
}

function typeCartThenDeleteA(client: DocumentClient) {
  [..."cart"].forEach((value, index) =>
    client.applyLocalEdits([{ kind: "insert", index, value }]),
  );
  client.applyLocalEdits([{ kind: "delete", index: 1 }]);
}

describe("DocumentClient offline queue", () => {
  beforeEach(() => {
    stored.clear();
    vi.stubGlobal("WebSocket", FakeSocket);
  });
  afterEach(() => vi.unstubAllGlobals());

  test("replays both the insert and the delete of a character", async () => {
    const client = await start();
    client.setSimulatedOffline(true);
    typeCartThenDeleteA(client);
    client.setSimulatedOffline(false);
    const socket = FakeSocket.last;
    socket.emit("message", { type: "sync", docId: "d", seq: 0, ops: [] });

    const server = new Rga("server");
    server.applyAll(socket.sentOps());
    expect(server.read()).toBe("crt");
    client.dispose();
  });

  test("an ack empties the queue, deletes included", async () => {
    const client = await start();
    typeCartThenDeleteA(client);
    const ops = FakeSocket.last.sentOps();
    FakeSocket.last.emit("message", {
      type: "ack",
      docId: "d",
      seq: 1,
      opIds: ops.filter((op) => op.type !== "delete").map(opIdOf),
      deletedIds: ops.filter((op) => op.type === "delete").map(opIdOf),
    });
    expect(stored.size).toBe(0);
    client.dispose();
  });

  test("a delete saved under the old key is still cleared by its ack", async () => {
    const targetId = { counter: 1, replicaId: "me" };
    stored.set("1@me", {
      docId: "d",
      opId: "1@me",
      op: { type: "delete", targetId },
      createdAt: 0,
    });
    const client = await start();
    FakeSocket.last.emit("message", {
      type: "ack",
      docId: "d",
      seq: 1,
      opIds: [],
      deletedIds: [targetId],
    });
    expect(stored.size).toBe(0);
    client.dispose();
  });
});
