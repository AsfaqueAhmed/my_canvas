---
name: run-project
description: Use when the user wants to start, run, or restart the my-canvas dev environment (Next.js app + Postgres via Docker) — e.g. "run the project", "start the dev server", "the app won't start", "reset the db". Covers first-time setup and everyday startup/troubleshooting for this repo specifically.
---

# Running my-canvas locally

my-canvas is a single Next.js 14 (App Router) app with Prisma + PostgreSQL (run via
Docker) and local filesystem storage for uploads. There is no monorepo/Turborepo here
and no separate backend service — API routes live under `src/app/api`.

## Everyday startup (fast path)

1. Ensure Postgres is up:
   ```bash
   docker compose ps
   ```
   If the `db` service isn't `Up`/`healthy`, start it:
   ```bash
   docker compose up -d
   ```
2. Start the dev server:
   ```bash
   pnpm dev
   ```
   App runs at http://localhost:3000. `pnpm dev` is `next dev` — no separate build step needed.

That's it for the common case (DB container already provisioned, deps already installed).

## First-time setup (clean checkout)

Run in order:

```bash
pnpm install
cp .env.example .env        # only if .env doesn't already exist — don't overwrite a real one
docker compose up -d        # starts Postgres on localhost:5433 (user/pass/db: canvas/canvas/my_canvas)
pnpm prisma generate
pnpm prisma migrate dev     # applies migrations, creates schema
pnpm dev
```

Notes:
- `.env` needs `DATABASE_URL`, `AUTH_SECRET` (generate with `openssl rand -base64 32`),
  `UPLOAD_DIR` (defaults to `./uploads`), `MAX_FILE_SIZE_MB`.
- `prisma.config.ts` reads `DATABASE_URL` from env via `dotenv/config` — no `--schema` flag needed,
  it's preconfigured to `prisma/schema.prisma`.
- The `uploads/` directory at repo root must exist and be writable — it's where Asset files
  (images/audio) land locally (see `src/lib/storage`).

## Common problems

- **"Can't reach database server" / Prisma connection errors** — the `db` container isn't
  running or isn't healthy yet. Run `docker compose up -d` then `docker compose ps` and wait
  for `healthy` before retrying.
- **Port 3000 already in use** — another `next dev` is likely already running; check
  `lsof -i :3000` before starting a second instance.
- **Port 5433 conflict** — this compose file maps Postgres to host port `5433` (not the
  default 5432) specifically to avoid clashing with other local Postgres instances. If 5433
  is also taken, find what's bound to it (`lsof -i :5433`) rather than changing the mapping,
  since `DATABASE_URL` in `.env` is hardcoded to 5433.
- **Prisma client out of sync after a schema change** — run `pnpm prisma generate` again
  (and `pnpm prisma migrate dev` if the schema itself changed) before restarting `pnpm dev`.
- **Auth/session errors** — `AUTH_SECRET` must be set in `.env` (next-auth v5 beta is used;
  see `src/lib/auth`).

## Shutting down

```bash
# stop dev server: Ctrl+C in its terminal

# stop the DB container (keeps data volume):
docker compose down

# stop and wipe DB data (destructive — only if you want a clean slate):
docker compose down -v
```

## Useful inspection commands

```bash
pnpm prisma studio     # browse DB data in a GUI at localhost:5555
docker compose logs -f db   # tail Postgres logs
pnpm lint               # next lint
pnpm build               # production build check
```
