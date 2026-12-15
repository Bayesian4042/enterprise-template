import type { Metadata } from 'next';
import { ProjectOverviewContainer } from '@/features/projects';

export const metadata: Metadata = { title: 'Project' };

export default async function ProjectPage({
  params,
}: PageProps<'/projects/[projectId]'>) {
  const { projectId } = await params;

  return <ProjectOverviewContainer projectId={projectId} />;
}
