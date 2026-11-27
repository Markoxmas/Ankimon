# Ankimon

Hello-world monorepo skeleton. See [docs/STACK.md](docs/STACK.md) for the full stack plan.

## Structure

- `apps/web` — Vite + React + TypeScript
- `apps/api` — Fastify API
- `packages/shared` — shared constants/types (minimal for now)
- `docker-compose.yml` — PostgreSQL for local dev

## Prerequisites

- Node.js 20+
- pnpm 9+
- Docker (for Postgres)

## Local development

```bash
cp .env.example .env
pnpm install
pnpm db:up          # start Postgres
pnpm dev            # web :5173 + api :3000
```

Open http://localhost:5173 — you should see frontend, API message, and database status.

### Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Web + API in parallel |
| `pnpm dev:web` | Frontend only |
| `pnpm dev:api` | API only |
| `pnpm db:up` | Start Postgres container |
| `pnpm db:down` | Stop Compose stack |
| `pnpm build` | Build all packages |