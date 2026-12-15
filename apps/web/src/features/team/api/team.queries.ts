import { queryOptions } from '@tanstack/react-query';
import { teamList, type TeamMemberDto } from '@repo/api-client';
import type { TeamMember } from '@/features/team/model/member';
import { request } from '@/shared/api/request';
import '@/shared/api/api-client';

export const teamKeys = {
  all: ['team'] as const,
  list: () => [...teamKeys.all, 'list'] as const,
};

function toMember(dto: TeamMemberDto): TeamMember {
  return dto;
}

export const teamQueries = {
  list: () =>
    queryOptions({
      queryKey: teamKeys.list(),
      queryFn: ({ signal }) =>
        request(async () => (await teamList({ signal })).map(toMember)),
    }),
};
