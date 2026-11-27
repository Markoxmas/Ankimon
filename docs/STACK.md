# Ankimon — stack plan

Personal language-learning web app: **Anki-style flashcards** (daily reviews, spaced repetition) plus **grammar/concept notes**. Single user, real database, cheap VPS hosting (~€4–6/month).

---

## Product constraints

| Requirement | Decision |
|-------------|----------|
| Users | One (you) — no signup, no multi-tenant |
| Data | Server-side database (not localStorage as source of truth) |
| Access | Desktop + mobile browser, online-only for v1 |
| Hosting | Small VPS (e.g. Hetzner), Docker Compose |
| Budget | A few euros per month |

---

## Recommended stack

### Frontend

| Tool | Role |
|------|------|
| **Vite** | Dev server and production build |
| **React 18** + **TypeScript** | UI |
| **Redux Toolkit** | Client state (review session, UI) |
| **RTK Query** | API calls, caching, mutations |
| **React Router** | Routes: home, decks, review, notes |
| **Tailwind CSS** | Layout; large tap targets on mobile for review |
| **Radix UI** (optional) or **MUI** | Accessible primitives if you want speed |

Notes editor (pick one when you build notes): **TipTap** or **MDXEditor** — store **markdown** in Postgres.

### Backend

| Tool | Role |
|------|------|
| **Node.js** + **TypeScript** | Runtime |
| **Fastify** | HTTP API |
| **Zod** | Request/response validation |
| **Drizzle ORM** | Schema, queries, migrations |
| **bcrypt** + signed session (JWT in HttpOnly cookie) | Single-user auth |

Spaced repetition **v1**: **SM-2** (or minimal Anki-like rules) in a dedicated module on the server (e.g. `apps/api/src/scheduling/sm2.ts`). Scheduling stays behind one interface so **FSRS** can replace SM-2 later without API churn.

### Database

| Tool | Role |
|------|------|
| **PostgreSQL 16** | Decks, cards, scheduling, review logs, notes |
| **Drizzle migrations** | Versioned schema in repo |

SQLite would be cheaper on RAM; Postgres is a better fit for notes search, JSON on cards, and growth without a migration drama.

### Infrastructure (one VPS)

| Tool | Role |
|------|------|
| **Docker Compose** | `postgres`, `api`, `caddy` |
| **Caddy** | HTTPS (Let’s Encrypt), serve static `web` build, reverse-proxy `/api` → Fastify |
| **Hetzner Cloud** (e.g. CX22) | ~€4–6/month |

Postgres should **not** be exposed on the public internet — only the API and Caddy on 80/443.

### Monorepo layout

```
Ankimon/
  apps/web/           # Vite React app
  apps/api/           # Fastify API
  packages/shared/    # Shared Zod schemas + TS types
  docker-compose.yml
  Caddyfile
  .env.example
```

**Package manager:** pnpm workspaces.

---

## Architecture

```mermaid
flowchart LR
  subgraph browser [Browser]
    SPA[React_SPA]
    RTK[RTK_Query]
    SPA --> RTK
  end

  subgraph vps [VPS_Docker]
    Caddy[Caddy_TLS]
    API[Fastify_API]
    PG[(PostgreSQL)]
    Caddy -->|static| SPA
    Caddy -->|/api| API
    API --> PG
  end

  RTK -->|HTTPS| Caddy
```

**Dev:** Vite on `:5173`, API on `:3000`, Postgres in Docker locally. Vite proxy or `VITE_API_URL` for API calls.

**Prod:** Build `apps/web` → static files mounted/served by Caddy; API is an internal container port.

---

## Data model (MVP)

**Flashcards**

- `decks` — name, optional language
- `cards` — deck_id, front, back, `extra` JSON (reading, examples, audio URL later)
- `card_scheduling` — 1:1 with card: `due_at`, interval, ease, repetitions, lapses, state (`new` | `learning` | `review` | `relearning`)

**Reviews**

- `review_logs` — card_id, rating (1–4 = again/hard/good/easy), interval after review, timestamp

**Notes**

- `note_folders` (optional at first)
- `notes` — title, `body_markdown`, tags, folder_id, timestamps

**Auth data**

- One `users` row seeded from env; no public signup.

---

## Authentication

Single user, no short-lived access tokens (nothing that forces re-login every few hours).

**Flow:** Log in once → API sets a **long-lived HttpOnly cookie** (e.g. ~60 days, **sliding expiry** extended while you use the app). The browser sends it on every request; RTK Query uses `credentials: 'include'`. Do **not** store auth in `localStorage`.

**Cookie flags:** `HttpOnly`, `Secure` (prod), `SameSite=Lax`.

**Endpoints:** `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. All other API routes require a valid session; invalid/missing → 401 → redirect to login.

**Password again only when:** new device, cleared site data, explicit logout, long idle period until cookie expires, or secret rotation.

**Optional later:** Postgres `sessions` table if you want instant revoke; for one user, a signed cookie alone is enough.

---

## API surface (MVP)

REST for RTK Query:

| Area | Endpoints |
|------|-----------|
| Auth | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Decks & cards | CRUD |
| Reviews | `GET /api/reviews/today`, `POST /api/reviews/:cardId` |
| Notes | CRUD, `GET /api/notes?search=&tag=` |

Paginate list endpoints from the start.

---

## Security (app on the public internet)

1. Login required on all non-auth API routes (see Authentication).
2. **CORS** restricted to your production origin (and localhost in dev).
3. **Rate limit** login endpoint.
4. Strong `JWT_SECRET` (or session secret) in env.
5. Optional: Caddy **basic auth** in front of the whole site.

---

## Cost estimate

| Item | Typical cost |
|------|----------------|
| Hetzner VPS | €4–6 / month |
| Domain | ~€10–15 / year (~€1 / month) |
| Managed DB / BaaS | **None** (Postgres on same VPS) |

Optional: Hetzner Storage Box + cron `pg_dump` for off-server backups (~€3/month).

---

## Out of scope for v1

- Offline sync / PWA with queue cache
- Anki `.apkg` import/export
- Multiple users or teams
- Heavy media hosting (use external URLs first)

---

## Alternatives (if priorities change)

| Goal | Alternative |
|------|-------------|
| Less backend code | **PocketBase** on VPS (SQLite, built-in auth) + React |
| No VPS ops | **Cloudflare Pages** + **Workers** + **D1** (near-zero at low usage) |
| DB off the VPS | **Neon** / **Turso** free tiers + VPS only for API (or serverless API) |
| One deployable app | **Next.js** API routes + Postgres (works; separate Fastify API keeps review logic clearer long-term) |

**Chosen path:** VPS + **Fastify + Postgres + Caddy** — predictable cost, full control, familiar TS stack.

---

## Implementation order (step by step)

1. Monorepo scaffold (`web`, `api`, `shared`).
2. Docker Compose: Postgres (+ later API/Caddy).
3. Drizzle schema and migrations.
4. Single-user auth.
5. Decks/cards CRUD (API + minimal UI).
6. SM-2 + review session UI.
7. Notes (markdown).
8. Production deploy: Hetzner, DNS, TLS, backups.