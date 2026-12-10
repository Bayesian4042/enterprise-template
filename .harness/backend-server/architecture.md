# Server architecture

Where code goes in a backend service. The server is organised by business area first, then by layer.

## Layout

```
src/
├── modules/                    # One folder per business area
│   ├── users/
│   │   ├── users.module.ts     # The Nest module: wires the layers, exports what other modules may use
│   │   ├── domain/             # Entities and business rules
│   │   ├── ports/              # UserRepositoryPort: what the module needs from outside, as abstract classes
│   │   ├── services/
│   │   │   ├── users.service.ts    # The module's public API; each method calls one use case
│   │   │   ├── user.dto.ts         # What the service returns
│   │   │   └── use-cases/          # One class per action: GetUserUseCase, ListUsersUseCase
│   │   ├── infrastructure/     # UserRepository implements the port; external API clients, message publishers
│   │   └── controllers/        # UsersController; listeners/ or jobs/ beside it for other entry points
│   └── feature-flags/          # Catalog comes from @repo/flags; this module stores the on/off state
├── shared/                     # Flat. Technical code every module uses, no business rules
│   ├── auth/
│   │   ├── auth.module.ts      # Wires Better Auth, the global guards and AbilityFactory
│   │   ├── auth.ts             # The Better Auth instance: passwords, sessions, rate limits, admin and 2FA plugins
│   │   ├── auth-user.ts        # AuthUser: the signed-in caller on each request
│   │   ├── decorators/         # @Public(), @CurrentUser(), @CheckPolicies()
│   │   ├── guards/             # AuthGuard (session), PoliciesGuard (CASL)
│   │   └── policies/           # AbilityFactory wraps @repo/authz defineAbility
│   ├── database/               # PrismaModule, PrismaService
│   │   └── exception/          # PrismaExceptionFilter
│   ├── logging/                # Pino root logger, request logging with request ids, Nest logger adapter
│   ├── security/               # Global rate limit (ThrottlerGuard), CSRF origin check
│   ├── exception/              # ErrorResponse, GlobalExceptionFilter, DomainError
│   ├── queue/                  # QueueModule: the Redis connection and default retry policy for BullMQ
│   ├── notifications/          # Email. Every module calls NotificationsService
│   │   ├── notifications.module.ts  # Exports NotificationsService only; picks the email sender from config
│   │   ├── domain/email.ts          # Email: to, subject, text
│   │   ├── ports/                   # EmailQueuePort, EmailSenderPort
│   │   ├── services/                # sendEmail() → QueueEmailUseCase; DeliverEmailUseCase for the worker
│   │   ├── infrastructure/          # EmailQueue (BullMQ), AzureEmailSender, LogEmailSender
│   │   └── jobs/email.worker.ts     # Takes jobs off the `email` queue and delivers them
│   └── audit/                  # The trail. Every module calls AuditService
│       ├── audit.module.ts         # Global. Exports AuditService only
│       ├── domain/audit-event.ts   # AuditEntry and AuditEvent. No framework imports
│       ├── ports/audit.repository.port.ts  # AuditRepositoryPort: save(event)
│       ├── services/
│       │   ├── audit.service.ts    # record()
│       │   └── use-cases/record-audit.use-case.ts  # Fills in the request and emits `audit.recorded`
│       ├── infrastructure/
│       │   └── audit.repository.ts      # Implements AuditRepositoryPort: writes auditLog rows
│       ├── controllers/
│       │   ├── audit.decorator.ts       # @Audit('action', { target, targetParam })
│       │   ├── audit.interceptor.ts     # Records @Audit routes with actor and success/failure
│       │   └── auth-audit.hooks.ts      # createAuthAuditHooks: records sign-ins, sessions and user changes
│       └── listeners/audit.listener.ts  # Handles `audit.recorded`: logs it and saves it
├── config/                     # Overall app settings. Not a shared tool and not a business module
│   ├── app.config.ts           # registerAs('app'): env, port, log level
│   ├── env.ts                  # validateEnv: lists every problem, then returns Env
│   ├── env.schema.ts           # Zod shape of each environment variable
│   └── env.rules.ts            # Rules that read the whole environment
├── health/                     # Process probes. Not a business module, and nothing else imports it
│   ├── health.module.ts
│   └── health.controller.ts    # GET /api/health/live and GET /api/health/ready
├── openapi/                    # How the OpenAPI document is shaped. Not a second app
│   └── create-document.ts      # Title, version and operation ids
├── app.module.ts               # Root module: imports shared, health and business modules
└── main.ts                     # Starts Nest. Every Nest route uses the /api prefix. `--openapi` writes openapi.json and exits

test/                           # One folder per kind of test
├── unit/                       # Mirrors src/ folder for folder
│   ├── modules/users/services/use-cases/get-user.use-case.spec.ts
│   └── shared/auth/policies/ability.factory.spec.ts
└── e2e/                        # Whole-app tests through HTTP
```

## Tests

- **Unit tests live in `test/unit/`, mirroring `src/`** — The test for `src/modules/users/services/use-cases/get-user.use-case.ts` is `test/unit/modules/users/services/use-cases/get-user.use-case.spec.ts`. Never put specs inside `src/`.
- **Test use cases, not the service** — Use cases hold the logic. The service only delegates, so it needs no test of its own.
- **Import code under test with `@/`** — Same as source code: `import { GetUserUseCase } from '@/modules/users/services/use-cases/get-user.use-case.js'`. A fake shared by several specs lives beside them and is imported with `@test/`, which points at `test/unit/`.
- **Each kind of test has its own folder and command** — Unit tests end in `.spec.ts` and run with `pnpm test`. End-to-end tests go in `test/e2e/`, end in `.e2e-spec.ts` and run with `pnpm test:e2e`. Tests against a real database go in `test/integration/` when they arrive.

## Imports

- **Always import with `@/`** — `@/` points at `src/`: `import { PrismaService } from '@/shared/database/prisma.service.js'`. Never `./` or `../`, even for a file in the same folder. A moved file keeps working imports, and every import says exactly where the code lives. Oxlint rejects relative imports.
- **Keep the `.js` extension** — The server is an ES module, so imports name the compiled file. The Nest build rewrites `@/` to relative paths in `dist/`, so no runtime alias setup is needed.

## Modules

- **Name modules the way the business does** — `users`, `orders`, `billing`. Never `utils`, `common` or `helpers`.
- **Users is a module like any other** — It lives in `modules/users`. Other modules use what `UsersModule` exports.
- **A module exports only its service** — `UsersModule` exports `UsersService`, never a use case or a repository. Other modules call the service.
- **A module owns its data** — Only the orders module reads and writes order tables. Others ask it.
- **Modules talk through exports or events** — Billing uses a service the orders module exports, or reacts to an event it publishes. It never imports another module's `domain`, `infrastructure` or `controllers`.

## Layers

- **Add a layer when it has work to do** — Every module has `services/` and `controllers/`. Add `domain/` when there are real rules (state changes, money, limits) and `infrastructure/` when there is something to wrap.
- **Dependencies point inward** — `controllers` call the service; the service calls use cases; use cases use `domain` and `ports`, never `infrastructure`. `domain` depends on nothing outside itself except `@repo/authz/roles` and `DomainError`.
- **Domain code is plain TypeScript** — No Nest, Prisma, Better Auth or CASL. Roles may come from `@repo/authz/roles`. A business error extends `DomainError` from `@/shared/exception/domain.exception.js`. Oxlint fails the build if a file in `domain/` or `ports/` imports frameworks, or imports anything else from `services`, `infrastructure`, `controllers` or `shared`.
- **A port for everything outside the process** — Database, email, queues, other APIs. The port is an abstract class in `ports/`, so Nest can inject it without `@Inject`: `UserRepositoryPort` lists `findById`, `findAll`, `save`. The module binds it: `{ provide: UserRepositoryPort, useClass: UserRepository }`. Unit tests pass an in-memory class that extends the port.
- **One service per module, one use case per action** — `UsersService` is the entry point; each of its methods calls one use case, like `GetUserUseCase` with a single `execute` method. The logic lives in the use case, so the service stays a list of what the module can do.
- **Use cases don't call each other through the service** — If two use cases share steps, move the shared part into `domain/` or a helper beside them.
- **Controllers stay thin** — Read the input and the current user, call one service method, return its result. No business rules.
- **Name the repository for what it stores** — The port is `UserRepositoryPort`; `UserRepository` in `infrastructure/` implements it and only queries, through `PrismaService`. The tool never appears in either name. `User.from` turns a row into the entity. The one exception: when several adapters fill the same port, each names its provider, like `AzureEmailSender` and `LogEmailSender` for `EmailSenderPort`.

## Shared

- **Shared is one folder per tool** — `auth`, `database`, `logging`, `security`, `exception`, `audit`, `queue`, `notifications`. Code moves in only when every module needs it, never "in case". A tool with real work uses the same layers as a business module. Audit does.
- **No business rules in shared** — If it has behaviour for one business area, it belongs in that module.
- **Database access goes through `PrismaService`** — The only place a Prisma Client is created. Repositories inject it.

## Configuration

- **Config sits beside the app** — `src/config/` is overall process settings, like `health/` and `openapi/`. It is not a shared tool and not a business module.
- **Configuration is validated at startup** — `AppModule` loads `.env.development` or `.env.test` for those modes, and `.env` otherwise. A variable already set in the shell wins over the file. `loadEnv` checks every environment variable in `config/env.ts` and lists every problem. The global `app` namespace is registered there. Database, auth, queue and notifications each register their own namespace with `ConfigModule.forFeature`, reading that same validated environment. Read the namespace, never `process.env`.

## Feature flags

- **The catalog lives in `@repo/flags`** — Every flag is defined once, with its key, type (`release`, `experiment`, `ops`, `permission`), owner, the apps that read it, and the day a release or experiment flag should come out. Callers use the TypeScript name, so a typo or a removed flag fails the build.
- **The on/off state lives here** — `featureFlag` stores `enabled`. No row means off. `GET /api/feature-flags` returns the catalog with that state for any signed-in user. `PATCH /api/feature-flags/:key` is for admins and is audited as `feature_flags.updated`.
- **Each app evaluates for itself** — `isEnabled` reads a state map and fails closed. The web app loads the map and calls `useFlag`. Other modules call `FeatureFlagsService.isEnabled`.
- **An environment flag is not stored** — A definition that lists `environments` is on only in those environments. `isEnabledForEnv` answers it. The admin page shows it and cannot change it. `DEV_EMAIL_PASSWORD` is on in `development` only.

## Health

- **Probes sit beside the app** — `src/health/` is an entry point, like `openapi/`. It is not a business module, and no other module imports it.
- **Both routes are public** — `GET /api/health/live` answers while the process is up and returns 503 during shutdown. `GET /api/health/ready` pings the database with Terminus and returns 503 when it does not.

## Authentication and permissions

- **Better Auth answers "who is this?"** — Sign-in is Microsoft Entra ID under `/api/auth/*`. It stores users, sessions and accounts through Prisma. Email and password sign-in exists only when `NODE_ENV` is `development`, so a tester can create an account without Entra. Test and production leave it off.
- **Every route needs a session by default** — `AuthGuard` is global. Mark open routes with `@Public()`. Read the caller with `@CurrentUser()`.
- **CASL answers "may they do this?"** — Every permission is declared in `@repo/authz` (`defineAbility`). The server wraps it in `AbilityFactory`; the web app may use the same rules for UI. The API remains the authority.
- **Auth code goes in the folder for its kind** — New decorators in `decorators/`, guards in `guards/`, Nest ability wiring in `policies/`. Roles and ability rules live in `@repo/authz`.
- **Check type-level permissions on the route** — `@CheckPolicies((ability) => ability.can('manage', 'User'))` when the rule doesn't depend on a record.
- **Check record-level permissions in the use case** — `ability.can('read', subject('User', { id }))`, before loading the record, so a 404 never reveals that someone else's data exists.
- **Roles come from the server, never the client** — `role` is not accepted at sign-up. Change it through the Better Auth admin plugin (`/api/auth/admin/*`), which only `admin` users may call.
- **Microsoft is the sign-in for every environment** — `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` and `MICROSOFT_TENANT_ID` come from the Entra app registration. The redirect URI is `{BETTER_AUTH_URL}/api/auth/callback/microsoft`. A tenant GUID admits only that organization. `AUTH_DISABLE_SIGN_UP=true` rejects a Microsoft account that has no user yet.
- **Email and password follows `DEV_EMAIL_PASSWORD`** — That flag is on only in `development`, so the API accepts email and password there and refuses it in test and production. There is no mailer, so a development account is not asked to verify its address. The password is hashed by Better Auth and stored on the account row. It is never written to a log.

## Audit trail

- **Audit lives in `shared`** — Every module records through `AuditService`, and the trail belongs to no business area. It exports that service only. Health stays beside the app because nothing imports it.
- **The interceptor is not middleware** — Middleware is a function in the request pipeline, like `originCheck` and the request logger. The interceptor is how `shared/audit` watches routes marked `@Audit()`.
- **Audit is event-driven** — Code publishes an `AuditEntry`; `AuditListener` stores it in the `auditLog` table and logs it. Publishers never wait for storage, so auditing cannot slow down or fail the action. A failed write is logged as an error with the action name.
- **Mark a route with `@Audit()`** — `@Audit('users.updated', { target: 'User', targetParam: 'id' })` records the caller, the target id and the outcome after the route runs. Routes rejected by a guard are not recorded.
- **Record anything else with `AuditService`** — It is global, so any service or use case can inject it: `this.audit.record({ action: 'orders.refunded', actorId: actor.id, target: { type: 'Order', id }, metadata: { amount } })`. Request id, IP and user agent are added automatically. Other modules never import `domain`, `infrastructure`, `controllers` or `listeners`.
- **Auth activity comes in through hooks** — Better Auth calls `createAuthAuditHooks(audit)` on sign-in, sign-up, session and user changes. It is an entry point like the interceptor, so it sits in `controllers/`. `shared/auth/auth.ts` is the one file outside audit that imports it, because Better Auth takes hooks only when it is created.
- **Name actions `area.past_tense_verb`** — `users.role_changed`, `orders.refunded`. Auth events are named after the Better Auth path: `auth.sign-in.email`.
- **Never put secrets in `metadata`** — Audit rows are kept long-term and read by admins. No passwords, tokens or full request bodies.
- **The audit table is append-only** — Never update or delete rows from application code. It has no foreign keys, so entries outlive the users and records they mention.

## Notifications and queues

- **Send email with `NotificationsService`** — Import `NotificationsModule` and call `this.notifications.sendEmail({ to, subject, text })`. It returns once the job is on Redis, never after delivery.
- **Queueing never fails the caller** — Like audit, a queue error is logged and swallowed, so a notification cannot undo or fail the action that caused it. Call it after the change is saved.
- **The worker is an entry point** — `jobs/email.worker.ts` sits beside `controllers/` and `listeners/`. It only calls `DeliverEmailUseCase`; the rules stay in the use case.
- **Delivery throws to retry** — A sender that fails must throw. `QueueModule` sets 5 attempts with exponential backoff and keeps the last 1000 failed jobs.
- **One queue per kind of job, owned by its module** — Register it with `BullModule.registerQueue({ name })` in that module, and hide it behind a port. `shared/queue` only holds the connection and defaults.
- **Plain text, no secrets** — Email bodies are plain text built by the server. Never put tokens, passwords or full request bodies in an email or a job payload; jobs sit in Redis until they finish.
- **Development logs instead of sending** — Without `AZURE_COMMUNICATION_CONNECTION_STRING` and `EMAIL_FROM`, `LogEmailSender` logs the email. Production refuses to start without them, and requires `rediss://`.

## Request security

- **The order in `main.ts` matters** — Request logging, then helmet and CORS, then Better Auth, then the CSRF origin check, body parsers and validation. Better Auth must stay before the body parsers.
- **Validate every input with a DTO** — The global `ZodValidationPipe` parses bodies, params and query with Zod DTOs from `createZodDto`, and rejects values that do not match. Use `strictSchemaDeclaration` so every body, query and route param is a Zod DTO. `@CurrentUser()` is a custom parameter, not an input, so the pipe leaves it alone.
- **Rate limits are on by default** — `ThrottlerGuard` covers Nest routes and Better Auth covers `/api/auth/*`, with stricter limits on sign-in, sign-up, password reset and 2FA. Each health probe allows 2 requests a minute per address.
- **Cookie-authenticated writes must come from a trusted origin** — `originCheck` rejects POST, PUT, PATCH and DELETE requests with cookies whose `Origin` is not in `TRUSTED_ORIGINS`.
- **Set `TRUSTED_PROXIES` behind a load balancer** — Without it, every request appears to come from the proxy, and per-IP rate limits and session IPs are wrong.
- **Never log secrets** — The logger redacts `authorization`, `cookie`, `set-cookie` and password, token and secret fields. Don't work around it by logging raw requests.

## Database package

- **The schema lives in `packages/database`** — Shared by every backend service as `@repo/database`. Change it with a migration (`pnpm --filter @repo/database db:migrate`).
- **One file per domain, inside `models/`** — `prisma/schema.prisma` holds the only `generator` and `datasource`, and `prisma.config.ts` points `schema` at the `prisma/` directory so every `.prisma` file in it is read. Domain models live in `prisma/models/`, named for the domain (`user.prisma`, `audit.prisma`); a new domain adds a file there. Keep models that relate to each other in the same file. Relations across files work, but only when one domain genuinely references another.
- **Better Auth's tables follow its schema** — `models/user.prisma` holds `user`, `session`, `account`, `verification`, `twoFactor` and `rateLimit`, including the admin plugin's ban and impersonation fields. `models/audit.prisma` holds `auditLog`, which `shared/audit` writes. Change Better Auth's fields only together with its config.
- **Services own their runtime connection** — Each service sets its own `DATABASE_URL` and creates its client through `createPrismaClient`.
