export function WorkspaceGreeting({ name }: { name: string | null }) {
  return (
    <div className="grid gap-2">
      <p className="text-sm text-neutral-600 dark:text-neutral-300">
        Delivery workspace
      </p>
      <h1 className="text-2xl font-semibold">heizen</h1>
      <p className="max-w-md text-sm text-neutral-600 dark:text-neutral-300">
        Accounts, projects, and the people on them.
      </p>
      {name ? <p className="text-sm">Signed in as {name}.</p> : null}
    </div>
  );
}
