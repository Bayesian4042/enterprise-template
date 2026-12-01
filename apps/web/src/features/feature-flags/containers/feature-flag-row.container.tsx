'use client';

import { FeatureFlagRow } from '@/features/feature-flags/components/feature-flag-row';
import { useSetFeatureFlag } from '@/features/feature-flags/hooks/use-set-feature-flag';
import type { FeatureFlag } from '@/features/feature-flags/model/feature-flag';

export function FeatureFlagRowContainer({ flag }: { flag: FeatureFlag }) {
  const setFlag = useSetFeatureFlag();

  return (
    <FeatureFlagRow
      error={setFlag.error !== null}
      flag={flag}
      onToggle={(enabled) => setFlag.mutate({ key: flag.key, enabled })}
      pending={setFlag.isPending}
    />
  );
}
