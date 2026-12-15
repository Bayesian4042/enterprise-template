import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProjectListContainer } from '@/features/projects';

export const metadata: Metadata = { title: 'Projects' };

export default function ProjectsPage() {
  return (
    <Suspense>
      <ProjectListContainer />
    </Suspense>
  );
}
