# Enterprise template

Starting point for internal business apps. NestJS API, Next.js web app, PostgreSQL, Redis, Microsoft Entra ID sign-in.

## Stack

- **API** — NestJS 12, Prisma 7, Better Auth 1.7, CASL 7, Zod 4 (`nestjs-zod`)
- **Background jobs** — BullMQ 6 on Redis; email through Azure Communication Services
- **Web** — Next.js 16, React 19, TanStack Query 5, Tailwind CSS 4
- **API client** — Orval 8 generates a typed fetch client from the API's OpenAPI spec into `@repo/api-client`
- **Lint and format** — Oxlint, Prettier, Secretlint, Lefthook git hooks
- **Repo** — pnpm 12 workspaces, Turborepo 2, TypeScript 6, Vitest 4

## What's included

### Security

- [x] A session on every route, unless the route is marked `@Public()`
- [x] Permissions defined once in `@repo/authz` and enforced by the API
- [x] Zod validation on every body, query and route param
- [x] CSRF origin check and rate limits
- [x] Secretlint on every commit; secrets stay in `.env`
- [x] OSV-Scanner and `pnpm audit` in CI, Dependabot weekly
- [x] A threat model in the PR for a new route, integration or kind of data (STRIDE)

### Compliance

- [x] A request log for every API call, with a request id (Pino)
- [ ] A logger in the web app
- [x] Passwords, tokens, cookies and auth headers redacted from logs
- [x] An audit row for who did what: actor, action, outcome, target, IP, user agent and the same request id
- [x] Sign-in, sign-up, session and user changes recorded from Better Auth
- [x] Errors return that request id, not the internal message
- [x] The audit table is append-only, and a row outlives the user it mentions
- [x] No secrets in audit metadata, emails or queue jobs

### Architecture

- [x] One module per business area: controller, service, use cases, domain
- [x] Ports and adapters for the database, email and the queue
- [x] Shared tools: auth, database, audit, feature flags, notifications, queue
- [x] Guidelines in [`.harness/`](.harness/index.md)

### Type safety

- [x] TypeScript `strict` in every app and package, including `strictNullChecks`, `noImplicitAny` and `strictBindCallApply`
- [x] `noUncheckedIndexedAccess`: an array or record lookup can be `undefined`
- [x] `exactOptionalPropertyTypes`: an optional field is left out, not set to `undefined`, unless its type allows it
- [x] Oxlint rejects explicit `any`, unsafe use of `any` values, non-null assertions (`!`) and unnecessary type assertions
- [x] CI type-checks and lints every app and package, including the server's tests

### API contracts

- [x] The server owns every HTTP shape, as a Zod DTO
- [x] `@ZodResponse` writes those shapes into `apps/server/openapi.json`
- [x] `pnpm openapi:generate` builds the typed fetch client in `@repo/api-client`
- [x] CI fails if the committed spec or client is out of date
- [x] The web app maps a DTO to a feature type inside `api/` only
- [x] The server does not import `@repo/api-client`
- [x] Errors use one shape: `statusCode`, `message`, `requestId`

### Authentication and Authorization

- [x] Microsoft login through Entra ID and Better Auth
- [x] Email and password sign-in in development only
- [x] Roles `admin` and `user`, checked with CASL
- [x] Two-factor authentication on the API
- [ ] A web flow to enroll in two-factor and enter the code

### Domain

- [x] `User` entity, with the name rule on `changeName()`
- [x] `UserRepositoryPort`, implemented by Prisma
- [ ] A value object, such as `UserName`

### Web

- [x] Next.js app, signed-in routes, feature-flag admin page

### Testing

- [x] Vitest unit tests in `test/unit/`, mirroring `src/`
- [x] Use cases are tested; the service only delegates
- [x] A port is tested with an in-memory fake, imported with `@test/`
- [x] `pnpm test` is the same command CI runs
- [x] React Doctor comments on web changes in a pull request and does not block it
- [ ] End-to-end tests in `test/e2e/`, run with `pnpm test:e2e`
- [ ] Integration tests against a real database

### DevOps

- [x] GitHub Actions on every pull request and push to `main`
- [x] CI runs Secretlint, `pnpm audit`, lint, format, types, unit tests and the build
- [x] CI fails when `openapi.json` or `@repo/api-client` is stale
- [x] CI starts a Redis service container
- [x] OSV-Scanner checks the lockfile and both images, including a weekly run
- [x] A pull request fails only when OSV finds a new vulnerability
- [x] Lefthook runs Secretlint, lint and format before a commit
- [x] Actions are pinned to a commit SHA
- [x] A Dockerfile for the API and one for the web app
- [x] Health checks at `/api/health/live` and `/api/health/ready`
- [x] Migrations run with `pnpm db:deploy` before rollout, not on container start
- [ ] A workflow that deploys the images after CI
- [ ] SonarQube runs in CI
- [ ] CI uploads its reports to Heizen Studio

## Project structure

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
- `pnpm lint` — Oxlint with type-aware rules; builds the shared packages first
- `pnpm check-types` — type-check every app and package
- `pnpm format` — format with Prettier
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
  domain/user.entity.ts                # Entity and rules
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
