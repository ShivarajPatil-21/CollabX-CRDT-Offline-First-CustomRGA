# How CollabX works

## The idea

A normal editor describes an edit by position: "insert X at index 5". With two people typing, positions shift, so the same instruction can mean different places.

CollabX uses a CRDT (conflict-free replicated data type) called an RGA instead. Every character gets a permanent ID, and an edit refers to IDs rather than positions: "insert X after character `7@alice`".

- **Same spot, same time:** if two people insert after the same character, their IDs decide the order, so every copy picks the same one.
- **Deleting:** the character is hidden, not removed, so other edits can still refer to it.
- **Any arrival order:** an edit that arrives early waits for the character it depends on.

So copies that receive the same edits show the same text, with no central referee. This is also what makes offline editing possible: you edit your own copy and send the edits later.

## Parts

| Part | What it holds |
| --- | --- |
| Browser | A copy of the document, a queue of unsent edits (the outbox) and the last confirmed sequence number, saved in IndexedDB |
| Server | One in-memory room per open document |
| Postgres | Edits and snapshots |
| Redis | Sequence counters, presence, and messages between server instances |

No transaction spans these, so they can disagree after a failure.

## Document model

The document is an RGA: a linked list of characters.

- **Insert:** adds a character after another one. Each has a unique ID (counter and replica ID).
- **Delete:** hides a character but keeps its place (a tombstone).
- **Format:** turns a mark on or off. The highest ID wins.

Edits that arrive before the character they depend on wait in memory. Tombstones are never removed, so documents and snapshots keep growing.

## Messages

| From | Message | Purpose |
| --- | --- | --- |
| Client | `join` | Open a document, starting from a sequence number |
| Client | `op` | 1–2,000 edits |
| Client | `presence` | Cursor, selection, name, colour |
| Client | `leave` | Close the document |
| Server | `sync` / `snapshot` | Missing edits, or the whole document |
| Server | `broadcast-op` | Someone else's edits |
| Server | `ack` | Your edits were saved (`opIds`, and `deletedIds` for deletes) |
| Server | `presence-update` / `presence-leave` | Who is here |
| Server | `error` | Something failed |

Messages are validated for shape and size (1 MiB at most), not for whether the edits make sense.

## Edit propagation and acknowledgment

1. Redis assigns the batch a sequence number.
2. The server applies it and sends it to other users.
3. It publishes it to other server instances.
4. It saves it to Postgres.
5. It sends `ack` to the sender.

Others can see an edit **before it is saved**. A failed save returns `PERSIST_FAILED` and is not retried by the server.

## Catch-up, persistence, and snapshots

- A room loads the latest snapshot plus later edits.
- A joining client gets only the edits it lacks, or a full snapshot if it is too far behind.
- After 50 edits, a timer (every 10 seconds) saves a snapshot and deletes the edits it covers.
- Empty rooms are dropped after five minutes.
- Saving skips edits already stored. Delete keys start with `delete:` so they don't collide with inserts. Deletes lost before this prefix was added are not recovered.

## Consistency and failure boundaries

Offline recovery is **not guaranteed to be lossless**.

| Risk | What can happen |
| --- | --- |
| Tab closes mid-save | The browser's outbox, document and sequence number disagree, and it may ask for too little history |
| Failed database save | The edit survives only if the browser sends it again |
| Missed Redis message | Another server instance stays out of date until its room reloads |
| Redis data lost | Sequence numbers are reused; the server doesn't restore them from Postgres |
| Snapshot taken while edits arrive | There is no lock, so an edit can be left out |
| Two first joins at once | Duplicate room setup |
| Emoji and other multi-unit characters | Cursor and edit positions can be off |
| Presence | May be missing or stale; newcomers see others only after their next update |

## Security

There is no login, permission check or rate limit. Anyone who knows a document ID can read and edit it. `ALLOWED_ORIGINS` only restricts which websites' browsers can connect.

## Test evidence and gaps

The tests cover the CRDT, message schemas, server flows, the Postgres and Redis adapters, and the browser's offline queue (with a fake socket and storage).

Not tested: a real browser reconnect, missed messages between servers, snapshots during concurrent edits, loss of Redis data, and production deployments.
