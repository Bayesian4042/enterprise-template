# `@repo/database`

Prisma schema, migrations, client. PostgreSQL.

## Setup

`packages/database/.env` for the Prisma CLI (migrate, Studio):

```
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
```

Runtime `DATABASE_URL` on each service.

## Commands

From the repo root:

- `pnpm db:generate` — client into `src/generated` (gitignored)
- `pnpm db:migrate` — create and apply a migration locally
- `pnpm db:deploy` — apply pending migrations
- `pnpm db:studio` — Prisma Studio
- `pnpm build` — compile `dist` (`db:generate` first)
- `pnpm check-types` — typecheck (`db:generate` first)

## In a service

```ts
import { createPrismaClient } from '@repo/database';

const prisma = createPrismaClient(process.env.DATABASE_URL!);
```
