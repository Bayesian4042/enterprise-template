'use client';

import { useState } from 'react';
import { ChangeDecision } from '@/features/projects/components/change-decision';
import {
  useChange,
  useChangeAction,
  type ChangeAction,
} from '@/features/projects/hooks/use-projects';
import type { OptionKey } from '@/features/projects/model/project';
import { PageHeader, PageNav } from '@/features/workspace';
import { RequestError } from '@/shared/api/request';
import { Button, LinkButton } from '@/shared/components/button';
import { Skeleton, StateMessage } from '@/shared/components/state-message';

export function ChangeDecisionContainer({
  projectId,
  changeId,
}: {
  projectId: string;
  changeId: string;
}) {
  const ids = { projectId, changeId };
  const { data: change, error, isPending, refetch } = useChange(ids);
  const action = useChangeAction(ids);
  const [choice, setChoice] = useState<OptionKey | null>(null);
  const selected =
    choice ?? change?.proposedOption ?? change?.comparison.recommended ?? null;
  const crumbs = [
    change
      ? {
          label: change.project.clientName,
          href: `/accounts/${change.project.accountId}`,
        }
      : { label: 'Projects', href: '/projects' },
    {
      label: change?.project.name ?? 'Project',
      href: `/projects/${projectId}`,
    },
    { label: change?.code ?? 'Change' },
  ];

  function run(next: ChangeAction) {
    if (!change) {
      return;
    }

    action.mutate(
      { action: next, expectedVersion: change.proposalVersion },
      { onSuccess: () => setChoice(null) },
    );
  }

  return (
    <>
      <PageHeader title="Change request" />
      <PageNav crumbs={crumbs} />
      {
        isPending ? (
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:px-6">
            <Skeleton className="h-12 w-1/2" />
            <Skeleton className="h-28" />
            <Skeleton className="h-80" />
          </div>
        ) : error instanceof RequestError && error.status === 404 ? (
          <StateMessage
            action={
              <LinkButton href={`/projects/${projectId}`}>
                Back to project
              </LinkButton>
            }
            title="This change is not available"
          >
            It does not exist, or you have not been added to this project.
          </StateMessage>
        ) : error ? (
          <StateMessage
            action={<Button onClick={() => void refetch()}>Try again</Button>}
            title="The comparison did not load"
          />
        ) : (
          <ChangeDecision
            change={change}
            error={messageFor(action.error)}
            handlers={
              {
                onPropose: (option) => run({ kind: 'propose', option }),
                onSubmit: () => run({ kind: 'submit' }),
                onDecide: (verdict, reason) =>
                  run({ kind: 'decide', verdict, reason }),
              }
            }
            onSelect={setChoice}
            pending={action.isPending}
            selected={selected}
          />
        )
      }
    </>
  );
}

function messageFor(error: Error | null): string | null {
  if (!error) {
    return null;
  }

  if (error instanceof RequestError && error.status === 409) {
    return 'Someone updated this change while you were looking. The latest figures are loaded above. Check them and try again.';
  }

  if (
    error instanceof RequestError &&
    error.status < 500 &&
    error.serverMessage
  ) {
    return error.serverMessage;
  }

  return 'That did not save. Nothing changed. Try again in a moment.';
}
