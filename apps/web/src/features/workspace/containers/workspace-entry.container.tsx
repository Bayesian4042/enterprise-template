'use client';

import { useCurrentUser } from '@/features/users/hooks/use-current-user';
import { WorkspaceDestinations } from '@/features/workspace/components/workspace-destinations';
import { WorkspaceGreeting } from '@/features/workspace/components/workspace-greeting';

export function WorkspaceEntryContainer() {
  const { data: user } = useCurrentUser();

  return (
    <main className="mx-auto grid max-w-3xl gap-10 px-6 py-10">
      <WorkspaceGreeting name={user?.name ?? null} />
      <WorkspaceDestinations />
    </main>
  );
}
