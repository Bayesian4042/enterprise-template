'use client';

import { FeatureFlagRowContainer } from '@/features/feature-flags/containers/feature-flag-row.container';
import type { FeatureFlag } from '@/features/feature-flags/model/feature-flag';

export function FeatureFlagListContainer({ flags }: { flags: FeatureFlag[] }) {
  if (flags.length === 0) {
    return <p className="text-sm text-neutral-400">No feature flags.</p>;
  }

  return (
    <ul className="grid gap-3">
      {
        flags.map((flag) => (
          <li key={flag.key}>
            <FeatureFlagRowContainer flag={flag} />
          </li>
        ))
      }
    </ul>
  );
}
