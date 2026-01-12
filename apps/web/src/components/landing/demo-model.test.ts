import { describe, expect, test } from "vitest";
import { createPeers, editPeer, positionAfter, sync } from "./demo-model";

describe("landing demo model", () => {
  test("both copies converge and keep both offline edits", () => {
    const peers = createPeers("Plan\n");

    editPeer(peers.ava, "Plan\nbook flights");
    editPeer(peers.ben, "Plan\npack bags");
    sync(peers);

    const text = peers.ava.rga.read();
    expect(peers.ben.rga.read()).toBe(text);
    expect(text).toContain("book flights");
    expect(text).toContain("pack bags");
  });

  test("replaces text in the middle and tracks the cursor", () => {
    const peers = createPeers("one two three");

    editPeer(peers.ava, "one 2 three");
    sync(peers);

    expect(peers.ben.rga.read()).toBe("one 2 three");
    expect(positionAfter(peers.ben.rga, peers.ava.cursorId)).toBe(5);
  });
});
