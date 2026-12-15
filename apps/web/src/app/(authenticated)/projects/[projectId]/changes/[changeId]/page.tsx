import type { Metadata } from 'next';
import { ChangeDecisionContainer } from '@/features/projects';

export const metadata: Metadata = { title: 'Compare options' };

export default async function ChangePage({
  params,
}: PageProps<'/projects/[projectId]/changes/[changeId]'>) {
  const { projectId, changeId } = await params;

  return (
    <ChangeDecisionContainer
      changeId={changeId}
      projectId={projectId}
    />
  );
}
