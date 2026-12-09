---
name: engineering-guidelines
description: >-
  Follow this repository's engineering guidelines in .harness before writing,
  moving, or reviewing code. Use when changing the backend, frontend, Prisma
  schema, tests, configuration, modules, audit, auth, or anything the .harness
  guides cover (architecture, code style, principles, git).
---

# Engineering guidelines

The rules live in `.harness/`. Read them before changing code. Do not restate them in the change.

## Before editing

1. Read `.harness/index.md`.
2. Read `.harness/principles.md`.
3. Read the guide the index names for this change, and any skill it lists for the tool you use. Architecture decides where code goes. Code style decides how it looks.
4. When a rule does not fit, follow its intent and say so in the reply.

## Where code goes

- A business capability is a module under `apps/server/src/modules/<name>/`, with `services/` and `controllers/`. Add `domain/` only for real rules and `infrastructure/` only to wrap a tool. A module exports its service, nothing else.
- `shared/` is one folder per tool that every module uses: auth, database, logging, security, audit. Audit exports `AuditService`.
- `config/`, `health/` and `openapi/` sit beside `modules/`. Config is overall app settings. Health and openapi are entry points nothing else imports.
- Roles and CASL rules live in `packages/authz` (`@repo/authz`). Nest guards stay in `shared/auth`.
- Middleware is a function in the request pipeline, such as the origin check and the request logger. The interceptor in `shared/audit` is not middleware.
- The Prisma schema stays in `packages/database/prisma/`. One file per domain in `models/`.
