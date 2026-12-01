# Frontend

How the Next.js app is organised, and how a page decides whether the caller is signed in.

## React Doctor

- **Web-only skill** — The agent playbook lives in [`.ai/frontend-web/react-doctor/`](frontend-web/react-doctor/SKILL.md). Cursor loads it through `.cursor/skills/react-doctor`. Run `pnpm react-doctor` after React changes in `apps/web`.

## Layout

- **A feature owns its UI** — `src/features/<name>/` holds that feature's components, containers, hooks and queries. `src/shared/` is only what every feature uses, such as the API client and the auth client.
- **Routes stay thin** — A page in `src/app/` renders a feature. It does not fetch or hold rules.
- **The app group is signed in** — Pages under `src/app/(authenticated)/` require a session. `/login` is the only page that does not.

## Authentication

- **The proxy is the gate** — `src/proxy.ts` runs before a page renders. It asks the API `GET /api/auth/get-session`, forwarding the request cookie. No session redirects to `/login?from=<path>`. A session on `/login` redirects back to `from`.
- **Fail closed** — If the session check errors, the proxy treats the caller as signed out.
- **`from` is a path on this site** — It must start with `/` and not `//`. Anything else becomes `/`.
- **Sign-in is Microsoft, in the browser** — `authClient.signIn.social({ provider: 'microsoft' })` sends the user to Entra. The session cookie is set by the API. Do not store a token in `localStorage`.
- **Development also offers email and password** — The login page renders that form when `isEnabledForEnv('DEV_EMAIL_PASSWORD', NODE_ENV)` is true. That flag is on in development only. The page is public, so it does not use `useFlag`, which needs a signed-in session. A tester can create an account from the form. The password stays in the form until it is sent.
- **The callback stays on this origin** — `callbackURL` is built from `window.location.origin` plus the safe `from` path, and that origin is in the API's `TRUSTED_ORIGINS`.

## Feature flags

- **Names come from `@repo/flags`** — A component calls `useFlag('OPS_MAINTENANCE')`. The string key stays in the package.
- **The state comes from the API** — The signed-in layout loads `GET /api/feature-flags` once and passes it to `FlagProvider`. Until that load finishes, and whenever a flag has no row, `useFlag` is off.
- **Admins change flags at `/admin/feature-flags`** — The page is behind the same session gate as the rest of the app, and the API rejects the update unless the caller is an admin.
