import type { Metadata } from 'next';
import { WorkspaceEntryContainer } from '@/features/workspace';

export const metadata: Metadata = { title: 'Workspace' };

export default function WorkspacePage() {
  return <WorkspaceEntryContainer />;
}
