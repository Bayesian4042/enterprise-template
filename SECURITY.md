# Security policy

## Reporting a vulnerability

Please do not open a public issue for security problems.

Report them privately through [GitHub private vulnerability reporting](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability) on this repository, or email **security@example.com** (replace with your team's address).

Include what you found, how to reproduce it, and the impact you expect. We aim to acknowledge reports within 2 working days and to share a fix timeline within 7.

## Supported versions

Only the `main` branch receives security fixes.

## What is in place

- Every API route requires a session unless marked `@Public()`; permissions are checked with CASL.
- Sign-in is Microsoft Entra ID, with optional two-factor authentication. Email and password sign-in is enabled only when `NODE_ENV` is `development`.
- Rate limits on all routes, with stricter limits on sign-in, sign-up and 2FA.
- Security headers (helmet on the API, CSP and HSTS on the web apps), CORS and CSRF origin checks against `TRUSTED_ORIGINS`.
- Input validation on every request DTO, and a 100 kB request body limit.
- Structured logs with secrets redacted, and audit entries for sign-ins, account changes and admin actions.
- Secret scanning on commit and in CI, dependency audits, CodeQL, pinned GitHub Actions, and a minimum release age for npm packages.
