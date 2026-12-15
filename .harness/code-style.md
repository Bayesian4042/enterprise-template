# Code style

How code looks. The same rules apply to the server and the web app.

## Quality

- **Keep the code pristine** — Minimal, concise, and modular. No comment that restates the code. A comment stays only for a constraint or a contract the names cannot carry, such as a Zod field description published into OpenAPI.
- **No doc comments by default** — Don't add JSDoc or TSDoc (`/** ... */`) to functions, components, props or types. Names and types already say what they take and return. Write one only when a generated contract publishes it, such as OpenAPI, or when a caller must know a constraint the signature can't show.

## Naming

A name says what the code does in the business's words. A reader should not need to open it.

- **Name the action, not the field** — `rename`, `RenameUserUseCase`, `users.renamed`. Not `updateName`.
- **A question starts with `can`, `is` or `has`** — `canRead(actor, userId)` returns a boolean. The caller decides what happens: `if (!this.canRead(actor, userId)) throw new ForbiddenException()`.
- **No name that sounds like it does something else** — `allowRead` sounds like it grants access. `authorize`, `ensure`, `handle`, `process` and `check` don't say what they decide.
- **Don't repeat what the context says** — Inside `GetUserUseCase`, `canRead` is enough. Not `userCanReadUser`.
- **Repositories use storage verbs** — `findById`, `findAll`, `save`. Not the tool and not one field.
- **Errors name the broken rule** — `InvalidUserNameError`, not `UserError`.
- **Files end in their kind** — `*.entity.ts`, `*.use-case.ts`, `*.repository.ts`, `*.dto.ts`, `*.exception.ts`, `*.filter.ts`, `*.interface.ts`. An entity file is `user.entity.ts`; the class stays `User`. A plain type with no identity and no rules, such as `Email`, keeps its name.

## Formatting

- **Prettier owns layout** — Quotes, line width, trailing commas and JSX attribute wrapping come from the root `.prettierrc.json`. Run `pnpm format` to write it and `pnpm format:check` to fail on drift.
- **One config** — Do not add a second Prettier config for the server or the web app. Oxlint is what differs: React and Next rules in the web app, domain import boundaries in the server.

## Blank lines

Prettier wraps long lines. It does not insert a blank line between logical blocks, and Oxlint has no rule for it either. Write one blank line by hand. Prettier keeps that one and removes any extras.

- **After declarations** — A blank line between a group of `const`, `let` or `var` and the next kind of statement. Consecutive declarations stay together.
- **After a branch** — A blank line after an `if`, `for`, `while`, `switch` or `try` before the next statement.
- **Before a return** — A blank line before `return` when something comes above it.
- **Between functions** — A blank line between functions, methods and classes.

```tsx
const { data: user, error, isPending } = useCurrentUser();

if (isPending) return <RequestStatus message="Loading your profile…" />;

if (error instanceof RequestError && error.status === 401) {
  return <RequestStatus message="You are not signed in." />;
}

if (error) return <RequestStatus message="Could not load your profile." />;

return <UserCard user={user} />;
```

## Values before markup

A component declares what it will show, then the markup only reads those names. Props are unpacked at the top. Derived text is a variable above the `return`, not an expression inside the JSX.

```tsx
export function UserCard({ user }: { user: User }) {
  const { name, email, role } = user;

  return (
    <article>
      <h3>{name}</h3>
      <p>{email}</p>
      <p>{role}</p>
    </article>
  );
}
```

## Contract types

The Nest server owns the HTTP shapes. Zod schemas in `*.dto.ts` (via `createZodDto` and `@ZodResponse`) are written into `apps/server/openapi.json`, and `pnpm openapi:generate` turns that file into the Orval fetch client in `@repo/api-client`. The web app imports those types only in a feature's `api/` folder and maps them to a feature type before a hook, container, or component sees them. The server does not import `@repo/api-client`.

```ts
import type { UserDto } from '@repo/api-client';
import type { User } from '@/features/users/model/user';

function toUser(response: UserDto): User {
  const { id, name, email, role, emailVerified } = response;

  return { id, name, email, role, emailVerified };
}
```
