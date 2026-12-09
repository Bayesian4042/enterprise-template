# Security

Rules that keep users, data and the supply chain safe. They apply to the server and the web app.

| Guide                                   | Read it when                                          |
| --------------------------------------- | ----------------------------------------------------- |
| [Threat modelling](threat-modelling.md) | Adding a route, an integration, or a new kind of data |
| [OSV-Scanner](oss-scanner.md)           | Reading or ignoring a dependency vulnerability        |

## Requests

- **Every route needs a session** — `AuthGuard` is global. `@Public()` is a decision; say why in the PR.
- **Check permissions on the server** — Type-level on the route with `@CheckPolicies`, record-level in the use case before loading the record. The web app may hide a button; the API still decides.
- **Validate every input** — A Zod DTO for every body, param and query. Never trust a value the client sent, such as a role or an owner id.
- **Writes with cookies come from a trusted origin** — `originCheck` rejects the rest. Add an origin to `TRUSTED_ORIGINS`, never a wildcard.
- **Redirect only to paths on this site** — Build the target with `new URL(path, origin)` and check the result's origin is still yours.
- **Rate limits stay on** — `ThrottlerGuard` covers every Nest route. Skip it only for health probes.

## Data

- **Errors don't leak internals** — An unknown error returns 500 with `requestId`. The real message goes to the log.
- **Logs never hold secrets** — The logger redacts auth headers, cookies, passwords and tokens. Don't log raw requests or bodies.
- **Production uses TLS everywhere** — Startup fails without `https` for `BETTER_AUTH_URL` and `TRUSTED_ORIGINS`, and without `sslmode` on `DATABASE_URL`.
- **The audit trail is append-only** — No update or delete from application code.

## Secrets

- **Secrets live in env files, never in git** — `.env` is ignored everywhere; only `.env.example` is committed, with empty values.
- **secretlint guards every commit** — Pre-commit hook and CI. See [Git](../git.md#secrets).
- **A leaked secret is rotated** — Removing it from git history is not enough.

## Supply chain

- **Lockfile only** — CI installs with `--frozen-lockfile`.
- **New releases wait a day** — `minimumReleaseAge: 1440` in `pnpm-workspace.yaml`; Dependabot waits 3 days.
- **Install scripts are opt-in** — `allowBuilds` in `pnpm-workspace.yaml` lists the only packages allowed to run them.
- **Actions are pinned to a commit SHA** — With the tag in a comment.
- **Scanners run in CI** — [OSV-Scanner](oss-scanner.md) on the lockfile and both images, `pnpm audit` on every PR, Dependabot weekly.

## Images

- **Run as `node`, never root** — The last stage sets `USER node`.
- **Ship only what runs** — Multi-stage builds; no source, dev tools or `.env` files in the final image. `.dockerignore` keeps secrets out of the build context.
- **No install scripts in images** — Every `npm` and `pnpm` install uses `--ignore-scripts`. The one exception is pnpm's own installer, run by name, because it sets up the pnpm binary.
- **Pin the base image by digest** — Dependabot bumps it weekly.
- **No secrets in build args** — Build args stay in the image history. Secrets come from the platform at runtime.
