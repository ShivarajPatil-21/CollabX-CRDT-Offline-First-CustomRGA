# Deploying CollabX

## What you need

- A host for the web app (`apps/web`)
- A host for the server that supports long-lived WebSockets
- PostgreSQL
- Redis with persistence (it holds the sequence counters)

All server instances must share the same Postgres and Redis.

## Environment variables

| Variable | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Server, migrations | Required in production |
| `REDIS_URL` | Server | Required in production. A Redis protocol URL, not a REST URL |
| `ALLOWED_ORIGINS` | Server | Comma-separated exact origins. If empty, any origin can connect |
| `PORT` | Server | Default 8080 |
| `LOG_LEVEL` | Server | Optional |
| `NEXT_PUBLIC_WS_URL` | Web app | Server's WebSocket URL. Set it **before building** |

`NODE_ENV=production` turns off the local database and Redis defaults. Never put secrets in `NEXT_PUBLIC_` variables.

## Deploy

1. **Create the tables.** The server never does this itself.
   ```sh
   pnpm --filter @collabx/database db:generate
   pnpm --filter @collabx/database db:deploy
   ```
2. **Deploy the server** using one of these:

   | Option | Notes |
   | --- | --- |
   | Root `Dockerfile` | Server only. Runs no migrations |
   | `pnpm build:server`, then run `apps/server` with `npm start` | Listens on `PORT` |
   | `apps/server/api/ws.ts` (Vercel function) | WebSocket path is `/api/ws`; connections are limited to 300 seconds |

3. **Deploy the web app.** Build from the repository root with `pnpm build:web`.

Update the web app and server together when the message format changes.

## Check it works

`GET /health` only shows that the server process is running. It does not check Postgres or Redis. To check the whole path:

1. Open one document in two tabs and type in both.
2. Restart the server, reload, and confirm the text is still there.
3. With several server instances, make sure edits cross between them.

`apps/server/scripts/smoke-deployment.mjs` does a scripted check. Point it at your server with `COLLABX_WS_URL` and `COLLABX_ORIGIN`.

## Troubleshooting

| Problem | Check |
| --- | --- |
| Health check passes but joining fails with `INTERNAL_ERROR` | Migrations, `DATABASE_URL`, Redis connection |
| Connection rejected with 403 | `ALLOWED_ORIGINS` matches the web app's origin exactly |
| `SEQ_ALLOC_FAILED` | Redis connection |
| `PERSIST_FAILED` | Postgres. Others may already see an edit that wasn't saved |
| Servers show different text | Same Postgres and Redis; pub/sub errors |
| Old sequence numbers reused | Redis data was lost |

## Things to know

- The server has no graceful shutdown, so a restart can cut off a save in progress.
