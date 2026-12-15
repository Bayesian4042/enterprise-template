'use client';

import {
  ProjectChanges,
  ProjectOverview,
} from '@/features/projects/components/project-overview';
import { useProject } from '@/features/projects/hooks/use-projects';
import { PageHeader, PageNav } from '@/features/workspace';
import { RequestError } from '@/shared/api/request';
import { Button, LinkButton } from '@/shared/components/button';
import { AccountMark, ProjectMark } from '@/shared/components/project-mark';
import { Skeleton, StateMessage } from '@/shared/components/state-message';

export type ProjectSection = 'overview' | 'changes';

export function ProjectOverviewContainer({
  projectId,
  section = 'overview',
}: {
  projectId: string;
  section?: ProjectSection;
}) {
  const { data: project, error, isPending, refetch } = useProject(projectId);
  const base = `/projects/${projectId}`;
  const crumbs = [
    project
      ? {
          label: project.clientName,
          href: `/accounts/${project.accountId}`,
          icon: (
            <AccountMark
              id={project.accountId}
              name={project.clientName}
            />
          ),
        }
      : { label: 'Projects', href: '/projects' },
    {
      label: project?.name ?? 'Project',
      icon: project ? (
        <ProjectMark
          id={project.id}
          name={project.name}
        />
      ) : undefined,
    },
  ];
  const tabs = [
    { label: 'Overview', href: base, active: section === 'overview' },
    {
      label: 'Change requests',
      href: `${base}/changes`,
      active: section === 'changes',
      count: project?.changes.length,
    },
  ];

  return (
    <>
      <PageHeader
        title={section === 'overview' ? 'Overview' : 'Change requests'}
      />
      <PageNav
        crumbs={crumbs}
        tabs={tabs}
      />
      {
        isPending ? (
          <div className="mx-auto grid max-w-[680px] gap-6 px-4 py-10">
            <Skeleton className="mx-auto size-10" />
            <Skeleton className="mx-auto h-9 w-2/3" />
            <Skeleton className="h-36" />
            <Skeleton className="h-56" />
          </div>
        ) : error instanceof RequestError && error.status === 404 ? (
          <StateMessage
            action={<LinkButton href="/projects">Back to projects</LinkButton>}
            title="This project is not available"
          >
            It does not exist, or you have not been added to it.
          </StateMessage>
        ) : error ? (
          <StateMessage
            action={<Button onClick={() => void refetch()}>Try again</Button>}
            title="The project did not load"
          />
        ) : section === 'changes' ? (
          <ProjectChanges project={project} />
        ) : (
          <ProjectOverview project={project} />
        )
      }
    </>
  );
}
