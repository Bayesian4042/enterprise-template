# `@repo/oxlint-config`

Shared [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) configurations.

- `base.json`: TypeScript and general correctness rules.
- `react.json`: `base.json` plus React hooks rules and browser globals.
- `next.json`: `react.json` plus Next.js rules and Next.js build output ignores.

Extend one from a project's `.oxlintrc.json`:

```json
{
  "extends": ["./node_modules/@repo/oxlint-config/next.json"]
}
```
