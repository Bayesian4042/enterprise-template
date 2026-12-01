# `@repo/database`

The shared Prisma schema, migrations and client for the PostgreSQL database. Services import `createPrismaClient` and the generated types from here.

## Setup

Create `packages/database/.env` with the connection string used by the Prisma CLI (migrations, Studio):

```
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
```

Each service also sets its own `DATABASE_URL` for runtime. They can point to different databases.

## Commands

Run these from the repository root with `pnpm --filter @repo/database <script>`, or from this folder.

| Script        | What it does                                            |
| ------------- | ------------------------------------------------------- |
| `db:generate` | Generates the client into `src/generated` (git-ignored) |
| `db:migrate`  | Creates and applies a migration in development          |
| `db:deploy`   | Applies pending migrations (CI and production)          |
| `db:studio`   | Opens Prisma Studio                                     |
| `build`       | Compiles to `dist`. Turbo runs `db:generate` first      |

`pnpm build` and `pnpm check-types` from the root run `db:generate` automatically, because Turbo declares it as a dependency in `turbo.json`.

## Use it in a service

```ts
import { createPrismaClient } from '@repo/database';

const prisma = createPrismaClient(process.env.DATABASE_URL!);
```
