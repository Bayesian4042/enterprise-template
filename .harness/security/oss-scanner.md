# OSV-Scanner

[OSV-Scanner](https://google.github.io/osv-scanner/) checks `pnpm-lock.yaml` against the [OSV](https://osv.dev) database. It reads more advisory sources than `pnpm audit` and shows results in GitHub's Security tab.

## Run it locally

```sh
brew install osv-scanner
osv-scanner scan source --lockfile pnpm-lock.yaml
```

## In CI

| Workflow             | Scans        | When                     | Fails on                        |
| -------------------- | ------------ | ------------------------ | ------------------------------- |
| `osv-scanner-pr.yml` | Lockfile     | Every PR                 | Vulnerabilities the PR adds     |
| `security.yml`       | Lockfile     | Push to `main`, weekly   | Any known vulnerability         |
| `security.yml`       | Both images  | Every PR, `main`, weekly | A broken build or a broken scan |
| `ci.yml`             | `pnpm audit` | Every PR                 | Any known vulnerability         |

The lockfile scans call Google's reusable workflow, pinned to a commit SHA, on the same CodeBuild runner as CI. Results show under Security → Code scanning.

**Updating** — Dependabot bumps the SHA. To do it by hand, find the commit for a tag with `git ls-remote https://github.com/google/osv-scanner-action 'refs/tags/<tag>^{}'`.

## Images

- **The `image` job in `security.yml`** — Builds the server and web images, then scans each one into `<app>.sarif`. Uncomment the upload step to send results to Security → Code scanning; that needs GitHub code scanning on the repo.
- **It reports, it doesn't block** — Most findings are in Debian packages from the Node base image, and many have no fix yet. Failing on them would block every PR. A scan that breaks still fails the job.
- **Fix by updating the base image** — Merge Dependabot's digest bump, then rebuild.

```sh
docker save server -o server.tar
osv-scanner scan image --archive server.tar
```

## Ignore a finding

Only when the vulnerable code can't be reached, with a reason and an end date. `osv-scanner.toml` in the repo root:

```toml
[[IgnoredVulns]]
id = "GHSA-xxxx-xxxx-xxxx"
effectiveUntil = 2027-03-31
reason = "Only used by the build; never runs in the server"
```

Prefer upgrading. If the fix is in a transitive package, add an `overrides` entry in `pnpm-workspace.yaml` instead.
