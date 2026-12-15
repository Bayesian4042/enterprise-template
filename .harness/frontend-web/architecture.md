# Web architecture

How the Next.js app is organised, and how a page decides whether the caller is signed in.

## React Doctor

- **Web-only skill** — The agent playbook lives in [`react-doctor/`](react-doctor/SKILL.md). Run `pnpm react-doctor` after React changes in `apps/web`.

## Layout

- **A feature owns its UI** — `src/features/<name>/` holds that feature's components, containers, hooks and queries. `src/shared/` is only what every feature uses, such as the API client and the auth client.
- **Routes stay thin** — A page in `src/app/` renders a feature. It does not fetch or hold rules.
- **The app group is signed in** — Pages under `src/app/(authenticated)/` require a session. `/login` is the only page that does not.

## Components

- **Containers fetch, components render** — A container calls the hooks and passes plain values down. A component only renders its props. Oxlint blocks hooks, queries and the API client in `components/`.
- **Name a file after what it draws** — `project-row.tsx`, `workspace-greeting.tsx`. Not by size or kind, such as `atoms/`, `molecules/` or `ui/`.
- **One file per part of the screen** — A feature's `components/` stays flat. A small piece used only in that file stays at the bottom of it, unexported.
- **A large component becomes a folder** — When a file passes about 300 lines, or a piece has its own state or events, make a folder with the same name. The main file keeps that name, and each piece gets its own file.

  ```
  components/project-list/
    project-list.tsx        the component the rest of the feature uses
    project-toolbar.tsx
    project-table.tsx
    project-row.tsx
    project-list.utils.ts   pure helpers: grouping, sorting, matching
  ```

- **Only the main file leaves the folder** — Other files are internal. The feature's `index.ts` is the only public entry point, so a component folder has no `index.ts` of its own.
- **Pure logic goes in `*.utils.ts`** — Grouping, sorting and filtering sit beside the component that uses them. A business rule the whole feature shares goes in `model/`.
- **Shared once a second feature needs it** — Move a piece to `src/shared/components/` then, not before. A feature never imports another feature's `components/`.
- **Import with the `@/` alias** — Also inside a component folder: `@/features/projects/components/project-list/project-row`.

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
