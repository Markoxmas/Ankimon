# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="${PNPM_HOME}:${PATH}"
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile

FROM deps AS build-web
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN pnpm --filter @ankimon/web build

FROM deps AS api
COPY packages/shared packages/shared
COPY apps/api apps/api
ENV NODE_ENV=production
WORKDIR /app/apps/api
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=5 \
	CMD node -e "fetch('http://127.0.0.1:3000/api/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["pnpm", "exec", "tsx", "src/index.ts"]

FROM caddy:2.8-alpine AS caddy
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build-web /app/apps/web/dist /srv