# CollabX

A collaborative text editor that runs in the browser. Open the same document link in two tabs and you can type in both, see each other's cursors, and keep writing if the connection drops.

The merging is done by an RGA (a sequence CRDT) in `packages/crdt`. The editor is Quill inside a Next.js app, and the server is Express with `ws`. Postgres stores operations and snapshots. Redis handles sequence numbers, presence, and passing edits between server instances.

## What it does

- Headings, bold, italic, underline, colours, highlights, lists, checklists, quotes, code blocks and links
- Live cursors and selections
- Offline editing: changes are queued in the browser and sent when you reconnect. There's a "Simulate offline" button to try it.
- Find, and export to `.txt`, `.md` or `.html`

There are no accounts. Anyone who has a document's link can edit it.

Offline sync has known gaps, so don't trust it with anything you can't afford to lose. [SYSTEM.md](SYSTEM.md) explains where it can go wrong.

## Running it locally

You need Node 22, pnpm 9 and Docker.

```sh
pnpm install
docker compose up -d   # Postgres and Redis
```

The server doesn't read `.env` by itself, so export the variables in your shell. `.env.example` has values that match the Docker setup.

```sh
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/collabx
export REDIS_URL=redis://localhost:6379

pnpm --filter @collabx/database db:generate
pnpm --filter @collabx/database db:deploy
pnpm --filter @collabx/crdt build
pnpm --filter @collabx/database build
pnpm --filter @collabx/protocol build
pnpm --filter @collabx/server dev
```

Then start the web app in a second terminal:

```sh
pnpm --filter @collabx/web dev
```

The server listens on port 8080, and the web app connects to `ws://localhost:8080` unless you set `NEXT_PUBLIC_WS_URL`.

## Layout

| Folder | What's in it |
| --- | --- |
| [`apps/web`](apps/web/README.md) | Next.js pages, the editor, the browser-side sync client |
| [`apps/server`](apps/server/README.md) | WebSocket server, rooms, persistence |
| [`packages/crdt`](packages/crdt/README.md) | The RGA |
| [`packages/protocol`](packages/protocol/README.md) | Zod schemas for the messages |
| [`packages/database`](packages/database/README.md) | Prisma schema and migrations |
| [`packages/ui`](packages/ui/README.md) | A button component (not used by the web app yet) |

## Tests

```sh
npm test
```

The Postgres and Redis tests are skipped if those services aren't running. One server test, for retrying a failed room eviction, is currently failing.

## More

- [SYSTEM.md](SYSTEM.md): how syncing works and what it doesn't guarantee
- [DEPLOYMENT.md](DEPLOYMENT.md): configuration and deployment
