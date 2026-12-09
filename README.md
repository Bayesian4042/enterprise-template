# Enterprise template

Starting point for internal business apps. NestJS API, Next.js web app, PostgreSQL, Microsoft Entra ID sign-in.

## Stack

- **API** — NestJS 12, Prisma 7, Better Auth 1.7, CASL 7, Zod 4 (`nestjs-zod`)
- **Web** — Next.js 16, React 19, TanStack Query 5, Tailwind CSS 4
- **API client** — Orval 8 generates a typed fetch client from the API's OpenAPI spec into `@repo/api-client`
- **Lint and format** — Oxlint, Prettier, Secretlint, Lefthook git hooks
- **Repo** — pnpm 12 workspaces, Turborepo 2, TypeScript 6, Vitest 4

## Layout

```
apps/
  server/            NestJS API (:4000, routes under /api)
  web/               Next.js app (:3001)
packages/
  database/          Prisma schema, migrations, client
  authz/             Roles and CASL permission rules
  flags/             Feature flag catalog
  api-client/        Typed client generated from the API
  ui/                Shared React components
  *-config/          TypeScript, Oxlint, Tailwind config
.harness/            Engineering guidelines
```

## Setup

Needs Node 26.13+, pnpm 12.16, PostgreSQL.

```sh
pnpm install
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
```

- `apps/server/.env` — `DATABASE_URL`, `BETTER_AUTH_SECRET`, Microsoft Entra ID values
- `packages/database/.env` — `DATABASE_URL` for the Prisma CLI

```sh
pnpm db:deploy
pnpm dev
```

The API will not start without the Microsoft values. In development, email and password sign-in also works for test accounts.

## Commands

- `pnpm dev` — run the API and web app
- `pnpm build` — build everything
- `pnpm lint` / `pnpm check-types` / `pnpm format`
- `pnpm test` — server tests
- `pnpm db:migrate` — create and apply a migration
- `pnpm db:deploy` — apply pending migrations
- `pnpm db:studio` — Prisma Studio
- `pnpm openapi:generate` — refresh `@repo/api-client` after API changes

## Deploy

One image per app. Build from the repo root.

```sh
docker build -f apps/server/Dockerfile -t server .
docker build -f apps/web/Dockerfile --build-arg NEXT_PUBLIC_API_URL=https://api.example.com -t web .
```

- **Server** — one image for every environment; env vars from `apps/server/.env.example` at runtime. Port 4000.
- **Web** — one image per environment; `NEXT_PUBLIC_API_URL` is fixed at build time. Port 3001.
- **Migrations** — run `pnpm db:deploy` once before rolling out, not on container start.
- **Health** — `GET /api/health/live` and `/api/health/ready` on the server.

## How it is built

- One module per business area in `apps/server/src/modules`: controller, service, use cases, domain
- Every route needs a session unless marked `@Public()`
- Permissions defined once in `@repo/authz`; the API enforces them
- Errors return one shape: `statusCode`, `message`, `requestId`
- Web app calls the API through `@repo/api-client`; sign-in goes through Better Auth

Read [`.harness/index.md`](.harness/index.md) before changing code.
