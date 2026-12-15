# Engineering guidelines

How we write and change code in this repository. Person or agent, the rules are the same.

Each rule has a short title and a line on what it means and why. If a rule doesn't fit a real situation, follow its intent and say so in the PR.

## Layout

```
.harness/
├── index.md, principles.md, code-style.md, git.md   # Whole repo
├── security/                                        # Whole repo: practices, threats, scanners
├── backend-server/                                  # apps/server
├── frontend-web/                                    # apps/web
├── business-knowledge/                              # The business and its words
└── risk-analysis/                                   # Known risks and decisions
```

A rule for the whole repo sits at the top. A rule for one app goes in that app's folder. A topic that grows gets its own folder with a `README.md`.

## Whole repo

| Guide                       | Read it when                                         |
| --------------------------- | ---------------------------------------------------- |
| [Principles](principles.md) | Always. Every other rule comes from these            |
| [Code style](code-style.md) | Writing any code: naming, formatting, contract types |
| [Git](git.md)               | Branches, commits, secrets, PRs                      |

## Security

| Guide                                            | Read it when                                    |
| ------------------------------------------------ | ----------------------------------------------- |
| [Best practices](security/README.md)             | Any change to routes, data, secrets or packages |
| [Threat modelling](security/threat-modelling.md) | A new route, integration or kind of data        |
| [OSV-Scanner](security/oss-scanner.md)           | Reading or ignoring a dependency vulnerability  |

## Server

| Guide                                                             | Read it when                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------------- |
| [Architecture](backend-server/architecture.md)                    | Deciding where code goes: modules, auth, audit, flags, Prisma |
| [Exception handling](backend-server/exception-handling/README.md) | Throwing and shaping errors                                   |

## Web

| Guide                                              | Read it when                                              |
| -------------------------------------------------- | --------------------------------------------------------- |
| [Architecture](frontend-web/architecture.md)       | Layout, components, sign-in and flags in the Next.js app  |
| [Code style](frontend-web/code-style.md)           | Writing React: logic out of JSX, branches, props, styling |
| [React Doctor](frontend-web/react-doctor/SKILL.md) | Finishing or fixing React code (agent skill)              |
