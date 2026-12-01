import {
  featureFlagsList,
  featureFlagsUpdate,
  type FeatureFlagDto,
} from '@repo/api-client';
import { queryOptions } from '@tanstack/react-query';

import { request } from '@/shared/api/request';
import type { FeatureFlag } from '@/features/feature-flags/model/feature-flag';

import '@/shared/api/api-client';

const flagTypes = ['release', 'experiment', 'ops', 'permission'] as const;

export const featureFlagKeys = {
  all: ['feature-flags'] as const,
  list: () => [...featureFlagKeys.all, 'list'] as const,
};

function toFeatureFlag(response: FeatureFlagDto): FeatureFlag {
  const {
    key,
    type,
    description,
    owner,
    apps,
    enabled,
    adjustable,
    expectedRemovalDate,
    updatedAt,
  } = response;
  const knownType = flagTypes.find((candidate) => candidate === type);

  if (!knownType) {
    throw new Error(`Unknown feature flag type: ${type}`);
  }

  return {
    key,
    type: knownType,
    description,
    owner,
    apps,
    enabled,
    adjustable,
    expectedRemovalDate,
    updatedAt,
  };
}

export const featureFlagQueries = {
  list: () =>
    queryOptions({
      queryKey: featureFlagKeys.list(),
      queryFn: ({ signal }) =>
        request(async () => {
          const { data } = await featureFlagsList({
            signal,
            throwOnError: true,
          });

          return (data ?? []).map(toFeatureFlag);
        }),
    }),
};

export function updateFeatureFlag(key: string, enabled: boolean) {
  return request(async () => {
    const { data } = await featureFlagsUpdate({
      path: { key },
      body: { enabled },
      throwOnError: true,
    });

    if (!data) {
      throw new Error('Empty response');
    }

    return toFeatureFlag(data);
  });
}
