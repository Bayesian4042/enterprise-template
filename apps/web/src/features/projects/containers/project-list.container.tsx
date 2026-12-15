'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ProjectList,
  type ProjectGrouping,
  type ProjectView,
} from '@/features/projects/components/project-list/project-list';
import {
  usePipeline,
  useProjects,
} from '@/features/projects/hooks/use-projects';
import { PageHeader } from '@/features/workspace';
import { RequestError } from '@/shared/api/request';
import { Button } from '@/shared/components/button';
import { Skeleton, StateMessage } from '@/shared/components/state-message';

const VIEWS: ProjectView[] = ['all', 'mine', 'attention'];
const GROUPINGS: ProjectGrouping[] = ['stage', 'lead', 'account', 'health'];

export function ProjectListContainer() {
  const { data: projects, error, isPending, refetch } = useProjects();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  // The pipeline is optional context: if it fails, projects still show.
  const { data: deals } = usePipeline();
  const show = params.get('show');
  const view = VIEWS.find((key) => key === show) ?? 'all';
  const group = params.get('group');
  const grouping = GROUPINGS.find((key) => key === group) ?? 'stage';

  function changeGrouping(next: ProjectGrouping) {
    const query = new URLSearchParams(params);

    if (next === 'stage') {
      query.delete('group');
    } else {
      query.set('group', next);
    }

    router.replace(`${pathname}${query.size ? `?${query}` : ''}`, {
      scroll: false,
    });
  }

  return (
    <>
      <PageHeader title="Projects" />
      {
        isPending ? (
          <div className="grid gap-3 p-4">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-20" />
            <Skeleton className="h-32" />
          </div>
        ) : error ? (
          <StateMessage
            action={<Button onClick={() => void refetch()}>Try again</Button>}
            title="Projects did not load"
          >
            {
              error instanceof RequestError && error.status >= 500
                ? 'The server had a problem. Your work is safe.'
                : 'Check your connection and try again.'
            }
          </StateMessage>
        ) : projects.length === 0 ? (
          <StateMessage title="You are not on a project yet">
            Ask a project manager to add you to their workspace. Projects you
            join appear here.
          </StateMessage>
        ) : (
          <ProjectList
            deals={deals ?? []}
            grouping={grouping}
            onGroupingChange={changeGrouping}
            projects={projects}
            view={view}
          />
        )
      }
    </>
  );
}
