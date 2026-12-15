import type { Metadata } from 'next';
import { ProjectOverviewContainer } from '@/features/projects';

export const metadata: Metadata = { title: 'Change requests' };

export default async function ProjectChangesPage({
  params,
}: PageProps<'/projects/[projectId]/changes'>) {
  const { projectId } = await params;

  return (
    <ProjectOverviewContainer
      projectId={projectId}
      section="changes"
    />
  );
}
