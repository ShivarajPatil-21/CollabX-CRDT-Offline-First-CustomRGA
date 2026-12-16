# CollabX

A collaborative text editor that runs in the browser. Open the same document link in two tabs to type together, see each other's cursors, and keep writing if the connection drops.

## Features

- Headings, bold, italic, underline, colours, highlights, lists, checklists, quotes, code blocks and links
- Live cursors and selections
- Offline editing: changes are queued and sent when you reconnect (try the "Simulate offline" button)
- Find, and export to `.txt`, `.md` or `.html`

There are no accounts: anyone with a document's link can edit it. Offline sync has [known gaps](SYSTEM.md#consistency-and-failure-boundaries), so don't trust it with anything you can't afford to lose.

## How it's built

- **Web:** Next.js with the Quill editor
- **Server:** Express with `ws`
- **Merging:** a custom sequence CRDT (RGA)
- **Storage:** Postgres for edits and snapshots; Redis for ordering, presence and passing edits between servers

## Run it locally

You need Node 22, pnpm 9 and Docker.

```sh
pnpm install
docker compose up -d   # Postgres and Redis
```

The server doesn't read `.env`, so set the variables in your shell:

```sh
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/collabx
export REDIS_URL=redis://localhost:6379
```

First time only, create the tables and build the shared packages:

```sh
pnpm --filter @collabx/database db:generate
pnpm --filter @collabx/database db:deploy
pnpm --filter @collabx/crdt build
pnpm --filter @collabx/database build
pnpm --filter @collabx/protocol build
```

Then start the server and the web app in separate terminals:

```sh
pnpm --filter @collabx/server dev   # port 8080
pnpm --filter @collabx/web dev      # http://localhost:3000
```

The web app connects to `ws://localhost:8080` unless you set `NEXT_PUBLIC_WS_URL`.

## Folders

| Folder | Contents |
| --- | --- |
| [`apps/web`](apps/web/README.md) | Pages, editor, browser sync client |
| [`apps/server`](apps/server/README.md) | WebSocket server, rooms, persistence |
| [`packages/crdt`](packages/crdt/README.md) | The RGA |
| [`packages/protocol`](packages/protocol/README.md) | Message schemas |
| [`packages/database`](packages/database/README.md) | Database schema and migrations |
| [`packages/ui`](packages/ui/README.md) | A button component (not used yet) |

## Tests

```sh
npm test
```

The Postgres and Redis tests are skipped if those services aren't running.

## More

- [SYSTEM.md](SYSTEM.md): how syncing works and where it can fail
- [DEPLOYMENT.md](DEPLOYMENT.md): configuration and deployment
