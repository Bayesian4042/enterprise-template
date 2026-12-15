import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  changeCommands,
  projectKeys,
  projectsQueries,
  type ChangeIds,
} from '@/features/projects/api/projects.queries';
import type { Change, OptionKey } from '@/features/projects/model/project';

export function useProjects() {
  return useQuery(projectsQueries.list());
}

export function usePipeline() {
  return useQuery(projectsQueries.pipeline());
}

export function useProject(id: string) {
  return useQuery(projectsQueries.detail(id));
}

export function useChange(ids: ChangeIds) {
  return useQuery(projectsQueries.change(ids));
}

type ChangeAction =

    | { kind: 'propose'; option: OptionKey }
    | { kind: 'submit' }
    | { kind: 'decide'; verdict: 'approve' | 'reject'; reason?: string };

export function useChangeAction(ids: ChangeIds) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      action,
      expectedVersion,
    }: {
      action: ChangeAction;
      expectedVersion: number;
    }) => {
      if (action.kind === 'propose') {
        return changeCommands.propose(ids, action.option, expectedVersion);
      }

      if (action.kind === 'submit') {
        return changeCommands.submit(ids, expectedVersion);
      }

      return changeCommands.decide(
        ids,
        action.verdict,
        expectedVersion,
        action.reason,
      );
    },
    onSuccess: (change: Change) => {
      queryClient.setQueryData(
        projectKeys.change(ids.projectId, ids.changeId),
        change,
      );
      void queryClient.invalidateQueries({ queryKey: projectKeys.list() });
      void queryClient.invalidateQueries({
        queryKey: projectKeys.detail(ids.projectId),
      });
    },
    onError: () => {
      void queryClient.invalidateQueries({
        queryKey: projectKeys.change(ids.projectId, ids.changeId),
      });
    },
  });
}

export type { ChangeAction };
