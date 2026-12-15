import { queryOptions } from '@tanstack/react-query';
import {
  pipelineList,
  projectsDecide,
  projectsFind,
  projectsFindChange,
  projectsList,
  projectsPropose,
  projectsSubmit,
  type ChangeDto,
  type DealDto,
  type ProjectDto,
  type ProjectSummaryDto,
} from '@repo/api-client';
import type {
  Change,
  Deal,
  OptionKey,
  Project,
  ProjectSummary,
} from '@/features/projects/model/project';
import { request } from '@/shared/api/request';
import '@/shared/api/api-client';

export const projectKeys = {
  all: ['projects'] as const,
  list: () => [...projectKeys.all, 'list'] as const,
  pipeline: () => [...projectKeys.all, 'pipeline'] as const,
  detail: (id: string) => [...projectKeys.all, 'detail', id] as const,
  change: (projectId: string, changeId: string) =>
    [...projectKeys.all, 'change', projectId, changeId] as const,
};

export type ChangeIds = { projectId: string; changeId: string };

function toSummary(dto: ProjectSummaryDto): ProjectSummary {
  return dto;
}

function toDeal(dto: DealDto): Deal {
  return dto;
}

function toProject(dto: ProjectDto): Project {
  return dto;
}

function toChange(dto: ChangeDto): Change {
  return dto;
}

export const projectsQueries = {
  list: () =>
    queryOptions({
      queryKey: projectKeys.list(),
      queryFn: ({ signal }) =>
        request(async () => (await projectsList({ signal })).map(toSummary)),
    }),
  pipeline: () =>
    queryOptions({
      queryKey: projectKeys.pipeline(),
      queryFn: ({ signal }) =>
        request(async () => (await pipelineList({ signal })).map(toDeal)),
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: projectKeys.detail(id),
      queryFn: ({ signal }) =>
        request(async () => toProject(await projectsFind(id, { signal }))),
    }),
  change: ({ projectId, changeId }: ChangeIds) =>
    queryOptions({
      queryKey: projectKeys.change(projectId, changeId),
      queryFn: ({ signal }) =>
        request(async () =>
          toChange(await projectsFindChange(projectId, changeId, { signal }))),
    }),
};

export const changeCommands = {
  propose: (
    { projectId, changeId }: ChangeIds,
    option: OptionKey,
    expectedVersion: number,
  ) =>
    request(async () =>
      toChange(
        await projectsPropose(projectId, changeId, { option, expectedVersion }),
      )),
  submit: ({ projectId, changeId }: ChangeIds, expectedVersion: number) =>
    request(async () =>
      toChange(await projectsSubmit(projectId, changeId, { expectedVersion }))),
  decide: (
    { projectId, changeId }: ChangeIds,
    verdict: 'approve' | 'reject',
    expectedVersion: number,
    reason?: string,
  ) =>
    request(async () =>
      toChange(
        await projectsDecide(projectId, changeId, {
          verdict,
          expectedVersion,
          reason,
        }),
      )),
};
