'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAccounts } from '@/features/accounts';
import { SignOutButton } from '@/features/auth';
import { useProjects } from '@/features/projects';
import { useCurrentUser } from '@/features/users';
import { WorkspaceShell } from '@/features/workspace/components/workspace-shell';

export function WorkspaceShellContainer({ children }: { children: ReactNode }) {
  const activePath = usePathname();
  const { data: projects } = useProjects();
  const { data: user } = useCurrentUser();
  const { data: accounts } = useAccounts();
  // Client-side people belong to one account; it replaces the Accounts list.
  const own = accounts?.find((account) => account.clientView);
  const shellProjects = (projects ?? []).map((project) => ({
    id: project.id,
    name: project.name,
    needsDecision: project.next.kind === 'decision',
  }));

  return (
    <WorkspaceShell
      activePath={activePath}
      homeAccount={own ? { id: own.id, name: own.name } : null}
      projects={shellProjects}
      signOut={<SignOutButton />}
      userName={user?.name ?? null}
    >
      {children}
    </WorkspaceShell>
  );
}
