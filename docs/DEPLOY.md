# Deploying Ankimon (single VPS)

Target: one small VPS (e.g. **Hetzner CX23**, ~€5–6/month), Docker Compose, empty database, username/password auth.

## Prerequisites

- Domain pointing at the VPS `A` record (recommended for HTTPS)
- Git clone on the server

## 1. Configure environment

On the server, copy and edit env:

```bash
cp .env.example .env
```

Set at least:

| Variable | Purpose |
|----------|---------|
| `POSTGRES_PASSWORD` | Strong DB password |
| `AUTH_SESSION_SECRET` | Long random string (32+ chars) |
| `ANKIMON_DOMAIN` | e.g. `ankimon.example.com` (or `:80` for HTTP-only on IP) |
| `ACME_EMAIL` | Optional; Let's Encrypt notices |

`docker-compose.prod.yml` sets `DATABASE_URL` to the internal `postgres` host — you do not need to change `DATABASE_URL` for production compose.

## 2. Build and start

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

- Postgres is **not** exposed publicly.
- Caddy serves the React build and proxies `/api` → API.
- API runs migrations on startup (empty DB: no languages until you add them).
- Demo seed scripts refuse to run when `NODE_ENV=production`.

### Create your login user (once)

After migrations, create the only user (no sign-up in the app):

```bash
docker compose -f docker-compose.prod.yml exec api \
  pnpm create-user yourname yourpassword
```

Locally:

```bash
pnpm --filter @ankimon/api create-user yourname yourpassword
```

Optional: copy `apps/api/scripts/create-user.example.ts` to `create-user.ts` for a local-only wrapper (gitignored).

## 3. Updates

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

## 4. Backups (recommended)

```bash
docker compose -f docker-compose.prod.yml exec postgres \
  pg_dump -U ankimon ankimon > backup-$(date +%F).sql
```

## Local smoke test

```bash
# .env: ANKIMON_DOMAIN=:80 and strong POSTGRES_PASSWORD
pnpm prod:build && pnpm prod:up
# open http://localhost
```