import { useQuery } from '@tanstack/react-query';
import { teamQueries } from '@/features/team/api/team.queries';

export function useTeam() {
  return useQuery(teamQueries.list());
}
