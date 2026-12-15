# Web code style

How React code in `apps/web` looks. The [repo code style](../code-style.md) still applies: naming, blank lines, values before markup, no doc comments. Where a component file goes is in [architecture](architecture.md#components).

## Logic stays out of JSX

- **Rules are plain functions** — Which items show, how they group and what a summary says are business rules. Write them as pure functions in the component's `*.utils.ts`, or in `model/` when the feature shares them. They can be tested without React.
- **Name the result in business words** — `visibleProjects(projects, view, query)`, `portfolioSummary(projects, deals)`. Not `filtered`, `data` or `list`.
- **The component reads like a sentence** — Work out the values, then render. No `.filter`, `.reduce` or string building inside the `return`.

```tsx
const shown = visibleProjects(projects, view, query);
const upcoming = comingSoonDeals(deals, view, query);
const isEmpty = shown.length === 0 && upcoming.length === 0;

return isEmpty ? <ProjectListEmpty … /> : <ProjectTable … />;
```

## Branches

- **No nested ternaries** — One ternary is fine. A second level becomes a lookup table, an early return or its own component.
- **A choice per key is a lookup table** — Copy, labels, order and filters that depend on a union value go in a `Record<Union, …>`. A new value is then one entry, and TypeScript fails the build if one is missing.

```ts
const IN_VIEW: Record<ProjectView, (project: ProjectSummary) => boolean> = {
  all: () => true,
  mine: (project) => project.mine,
  attention: needsAttention,
};
```

- **A different state returns early** — Loading, empty and search-miss states return before the main markup, or move to their own component such as `ProjectListEmpty`.

## Components

- **Props are typed inline** — `{ project }: { project: ProjectSummary }`. Pull out an `interface` only when two components share it.
- **Pass values and callbacks, not setters** — `onClearSearch`, `onGroupingChange`. Not `setQuery`, so the parent keeps how state changes.
- **State lives where it is used** — A search box's keyboard shortcut lives in the toolbar, not the list that renders the toolbar.
- **`'use client'` only where needed** — Add it to files that use state, effects or browser APIs. Plain rendering files leave it out.
- **Export only what leaves the file** — Helpers used by one module stay unexported.

## Styling

- **Tailwind classes inline** — Keep them on the element. Pull a repeated class string into a `const` in the same file, such as `linkClass`.
- **Use the theme tokens** — `text-muted`, `bg-surface`, `border-border`, `text-primary`. Not raw colours in features.
- **Pair status with words** — Colour alone never carries meaning. Add a label or `sr-only` text.
