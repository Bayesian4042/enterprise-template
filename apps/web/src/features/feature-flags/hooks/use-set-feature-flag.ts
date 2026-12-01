import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  featureFlagKeys,
  updateFeatureFlag,
} from '@/features/feature-flags/api/feature-flags.queries';

export function useSetFeatureFlag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ key, enabled }: { key: string; enabled: boolean }) =>
      updateFeatureFlag(key, enabled),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: featureFlagKeys.all }),
  });
}
