# Git

Every change traces back to a story. That's how anyone can find why a line exists.

## Branches

- **Name** — `<type>/<STORY-ID>-<short-name>`, like `feat/US-103-invoice-approval`.
- **Types** — `feat`, `fix`, `bugfix`, `hotfix`, `chore`, `refactor`, `docs`, `test`, `perf`, `ci`.
- **Releases** — Use the version: `release/1.4.0`.
- **One commit per logical step** — Each commit builds, passes the checks and can be reviewed on its own. Fold fix-ups into the commit they fix before review.

## Commits

- **Format** — `<STORY-ID>: <what changed>`, like `US-103: add invoice approval`.
- **Plain words** — Present tense, under 100 characters.
- **People only** — Never name an AI agent in commits, co-author lines or PRs.
- **Checks first** — Lint, format, type check and unit tests pass before every commit and push.

## Secrets

- **Secrets never reach git** — secretlint scans the staged files in the pre-commit hook and every tracked file in CI; `pnpm secrets:scan` scans the whole repo.
- **The allowlist holds only documented test fixtures** — An exact string in `.secretlintrc.json`, on the rule that flagged it, with a comment saying what it is. Never a path or a pattern.
- **A leaked secret is rotated** — Deleting it from the branch doesn't take it out of history.

## Pull requests

- **Title** — Same format as the commit. It becomes the commit on `main`, because PRs are squash-merged.
- **Description** — Summary (at most 10 words), changes (bullets of at most 25 words), test scenarios (`TC-01 - what was tested`). 150–200 words in all.
- **Small and reviewed** — `main` changes only through a reviewed PR with green checks.

## Enforcement

- **Pre-commit** — Lefthook (`lefthook.yml`) scans the staged files for secrets, formats them, and runs lint.
- **CI** — `.github/workflows/ci.yml` repeats the secret scan, then runs the audit, lint, format check, type check, unit tests, and build.
- **Branch names, commit messages, and the PR text** — Follow the rules above. The pull request template is `.github/pull_request_template.md`. No tool checks them yet.
