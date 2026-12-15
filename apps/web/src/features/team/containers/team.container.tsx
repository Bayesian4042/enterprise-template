'use client';

import { TeamTable } from '@/features/team/components/team-table';
import { useTeam } from '@/features/team/hooks/use-team';
import { PageHeader } from '@/features/workspace';
import { RequestError } from '@/shared/api/request';
import { Button } from '@/shared/components/button';
import { Skeleton, StateMessage } from '@/shared/components/state-message';

export function TeamContainer() {
  const { data: members, error, isPending, refetch } = useTeam();

  return (
    <>
      <PageHeader title="Team" />
      {
        isPending ? (
          <div className="grid gap-3 p-4">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-40" />
          </div>
        ) : error ? (
          <StateMessage
            action={<Button onClick={() => void refetch()}>Try again</Button>}
            title="The team did not load"
          >
            {
              error instanceof RequestError && error.status >= 500
                ? 'The server had a problem. Your work is safe.'
                : 'Check your connection and try again.'
            }
          </StateMessage>
        ) : members.length === 0 ? (
          <StateMessage title="No one here yet">
            People appear here once they join a workspace with you.
          </StateMessage>
        ) : (
          <TeamTable members={members} />
        )
      }
    </>
  );
}
