import { Rga, type Op } from "@collabx/crdt";

export type PeerId = "ava" | "ben";

export interface Peer {
  rga: Rga;
  /** Ops this peer made that the other one has not received yet. */
  outbox: Op[];
  /** Id of the last character this peer typed, used to draw its cursor. */
  cursorId: string | null;
}

export type Peers = Record<PeerId, Peer>;

export const other = (id: PeerId): PeerId => (id === "ava" ? "ben" : "ava");

const keyOf = (id: { counter: number; replicaId: string }) =>
  `${id.counter}:${id.replicaId}`;

export function createPeers(seed: string): Peers {
  const ava = new Rga("ava");
  const ben = new Rga("ben");

  seed.split("").forEach((char, index) => {
    ben.apply(ava.localInsert(index, char));
  });

  return {
    ava: { rga: ava, outbox: [], cursorId: null },
    ben: { rga: ben, outbox: [], cursorId: null },
  };
}

/** Turns a change of the visible text into CRDT operations. */
export function editPeer(peer: Peer, next: string): void {
  const previous = peer.rga.read();

  let start = 0;
  while (
    start < previous.length &&
    start < next.length &&
    previous[start] === next[start]
  ) {
    start++;
  }

  let end = 0;
  while (
    end < previous.length - start &&
    end < next.length - start &&
    previous[previous.length - 1 - end] === next[next.length - 1 - end]
  ) {
    end++;
  }

  for (let i = previous.length - end - 1; i >= start; i--) {
    peer.outbox.push(peer.rga.localDelete(i));
  }

  next
    .slice(start, next.length - end)
    .split("")
    .forEach((char, offset) => {
      const op = peer.rga.localInsert(start + offset, char);
      peer.outbox.push(op);
      peer.cursorId = keyOf(op.id);
    });
}

export function sync(peers: Peers): void {
  for (const id of ["ava", "ben"] as const) {
    peers[other(id)].rga.applyAll(peers[id].outbox);
    peers[id].outbox = [];
  }
}

/** Position in the visible text just after the given character. */
export function positionAfter(rga: Rga, id: string | null): number | null {
  if (id === null) return null;

  let position = 0;

  for (const node of rga.toSnapshot()) {
    if (!node.tombstone && node.value !== null) position++;
    if (keyOf(node.id) === id) return position;
  }

  return null;
}

/** Id of the character just before the given position. */
export function idBefore(rga: Rga, position: number): string | null {
  if (position <= 0) return null;

  let seen = 0;

  for (const node of rga.toSnapshot()) {
    if (node.tombstone || node.value === null) continue;
    seen++;
    if (seen === position) return keyOf(node.id);
  }

  return null;
}
