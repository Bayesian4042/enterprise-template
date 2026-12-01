'use client';

import type { FlagStates } from '@repo/flags';
import { FlagProvider } from '@repo/flags/react';
import type { ReactNode } from 'react';
import { useFeatureFlags } from '@/features/feature-flags/hooks/use-feature-flags';

export function FlagStateProvider({ children }: { children: ReactNode }) {
  const { data } = useFeatureFlags();
  const states: FlagStates = Object.fromEntries(
    (data ?? []).map((flag) => [flag.key, flag.enabled]),
  );

  return <FlagProvider states={states}>{children}</FlagProvider>;
}
