# Enterprise template

Starting point for internal business apps. NestJS API, Next.js web app, PostgreSQL, Redis, Microsoft Entra ID sign-in.

## Stack

- **API** — NestJS 12, Prisma 7, Better Auth 1.7, CASL 7, Zod 4 (`nestjs-zod`)
- **Background jobs** — BullMQ 6 on Redis; email through Azure Communication Services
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

Needs Node 26.13+, pnpm 12.16, PostgreSQL, Redis.

```sh
pnpm install
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
docker run -d -p 6379:6379 redis:8
```

- `apps/server/.env` — `DATABASE_URL`, `REDIS_URL`, `BETTER_AUTH_SECRET`, Microsoft Entra ID values. Leave the Azure email values empty in development; emails are logged instead of sent.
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

## Domain

Plain TypeScript in `modules/<name>/domain`. No Nest, no Prisma.

| Building block   | Is                      | Example                                                                                                                           |
| ---------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Entity**       | Identity + behaviour    | `User` — known by `id`; `changeName()` applies the rule and returns a new `User`                                                  |
| **Value object** | Immutable + rules       | None yet. Extract one when a value carries its own rules, like a `UserName` of 1–80 characters                                    |
| **Repository**   | Persistence abstraction | `UserRepositoryPort` in `ports/` — `findById`, `findAll`, `save`; `UserRepository` in `infrastructure/` implements it with Prisma |

- **Rules live on the entity or value object** — A broken rule throws a `DomainError` subclass, like `InvalidUserNameError`.
- **Use cases orchestrate** — Load with the repository, call the entity, save. Map domain errors to HTTP errors.
- **Repositories speak in entities** — Callers never see Prisma rows.

## Ports and adapters

Use cases depend on what they need, not on the tool that provides it.

```
modules/users/
  domain/user.ts                       # Entity and rules
  ports/user.repository.port.ts        # Port: abstract class UserRepositoryPort
  infrastructure/user.repository.ts    # Adapter: UserRepository implements the port with Prisma
  users.module.ts                      # { provide: UserRepositoryPort, useClass: UserRepository }
```

- **Port** — What the module needs from outside, in plain TypeScript. An abstract class, so Nest injects it without `@Inject`.
- **Adapter** — Implements the port with a tool: Prisma, an email provider, a queue. Lives in `infrastructure/`.
- **Add a port when a use case reaches outside the process** — Database, email, queues, other APIs. Rules inside the app stay on the entity.
- **Names say what, not how** — `UserRepositoryPort` and `UserRepository`, never `PrismaUserRepository`. Only when several adapters fill one port does the adapter name its provider: `AzureEmailSender`, `LogEmailSender`.
- **Tests swap the adapter** — Unit tests pass an in-memory class that extends the port. No database, no casts.

### Example: email through a queue

`shared/notifications` sends email without making the caller wait. Renaming a user is the working example.

```
RenameUserUseCase → NotificationsService.sendEmail()
  → QueueEmailUseCase → EmailQueuePort      (EmailQueue: BullMQ job on Redis)
  → EmailWorker (jobs/) → DeliverEmailUseCase → EmailSenderPort
                                                  ├─ AzureEmailSender  when Azure is configured
                                                  └─ LogEmailSender    otherwise
```

- **Other modules call `NotificationsService` only** — They never see the queue or the provider.
- **Queueing never fails the caller** — If Redis is down, the error is logged and the rename still succeeds.
- **Delivery retries** — A failed send throws; BullMQ retries it 5 times with exponential backoff, then keeps the job for inspection.
- **Changing provider is one line** — Another `EmailSenderPort` adapter, such as Gmail or SendGrid, replaces `AzureEmailSender` in `notifications.module.ts`.

Read [`.harness/index.md`](.harness/index.md) before changing code.
