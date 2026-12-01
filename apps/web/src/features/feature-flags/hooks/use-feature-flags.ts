import { useQuery } from '@tanstack/react-query';
import { featureFlagQueries } from '@/features/feature-flags/api/feature-flags.queries';

export function useFeatureFlags() {
  return useQuery(featureFlagQueries.list());
}
