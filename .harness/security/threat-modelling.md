# Threat modelling

Ask what can go wrong before writing the code. Ten minutes in the PR, not a document nobody reads.

## When

- A new route, especially `@Public()` or admin-only
- A new integration: a webhook, a vendor API, a file upload
- A new kind of data: personal, financial, health
- A change to sign-in, sessions, permissions or the proxy

## How

Four questions, answered in the PR description:

1. **What are we building?** — The data, who calls it, and what it trusts.
2. **What can go wrong?** — Walk STRIDE below for each entry point.
3. **What do we do about it?** — Name the control: guard, DTO, policy, limit, log.
4. **Did it work?** — A test for each control that matters.

| STRIDE                     | Ask                                     | Usual control here                      |
| -------------------------- | --------------------------------------- | --------------------------------------- |
| **S**poofing               | Can someone act as another user?        | Better Auth session, `AuthGuard`        |
| **T**ampering              | Can someone change data they shouldn't? | Zod DTO, CASL check in the use case     |
| **R**epudiation            | Can someone deny they did it?           | `@Audit()`, `AuditService`              |
| **I**nformation disclosure | Can someone see data they shouldn't?    | Permission before lookup, safe errors   |
| **D**enial of service      | Can someone exhaust it?                 | Throttler, body limit, pagination       |
| **E**levation of privilege | Can a member do an admin's job?         | Roles from the server, `@CheckPolicies` |

## This template

**Assets** — Sessions, user records, the audit trail, feature flags, env secrets.

**Trust boundaries**

```
Browser ──▶ Web (Next.js proxy) ──▶ API (/api) ──▶ PostgreSQL
   │                                   │
   └──────────── /api/auth ────────────┴──▶ Microsoft Entra ID
```

**Known gaps** — Fix or accept each one, then record it in `risk-analysis/`.

- **Open redirect on `/login?from=`** — `/\example.org` passes the "starts with `/`, not `//`" check and leaves the site.
- **Split subdomains lose the session** — Auth cookies are host-only, so a web host and an API host on different subdomains don't share them.
- **Health probes are rate limited** — 2 requests a minute per address; a probe every 10 seconds gets 429.
