'use client';

import { useFlag } from '@repo/flags/react';

export function MaintenanceNotice() {
  const enabled = useFlag('OPS_MAINTENANCE');
  const message =
    'The app is in maintenance. Some features may be unavailable.';

  if (!enabled) {
    return null;
  }

  return (
    <p className="bg-amber-100 px-6 py-2 text-sm text-amber-950">{message}</p>
  );
}
