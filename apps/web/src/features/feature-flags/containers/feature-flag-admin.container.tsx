'use client';

import { isAdmin } from '@/shared/auth/role';
import { RequestError } from '@/shared/api/request';
import { RequestStatus } from '@/shared/components/request-status';
import { FeatureFlagListContainer } from '@/features/feature-flags/containers/feature-flag-list.container';
import { useFeatureFlags } from '@/features/feature-flags/hooks/use-feature-flags';
import { useCurrentUser } from '@/features/users/hooks/use-current-user';

export function FeatureFlagAdminContainer() {
  const userQuery = useCurrentUser();
  const flagsQuery = useFeatureFlags();
  const user = userQuery.data;
  const flags = flagsQuery.data;

  if (userQuery.isPending || flagsQuery.isPending) {
    return <RequestStatus message="Loading feature flags…" />;
  }

  if (
    userQuery.error instanceof RequestError &&
    userQuery.error.status === 401
  ) {
    return <RequestStatus message="You are not signed in." />;
  }

  if (!isAdmin(user?.role)) {
    return <RequestStatus message="Only admins can manage feature flags." />;
  }

  if (flagsQuery.error || !flags) {
    return <RequestStatus message="Could not load feature flags." />;
  }

  return <FeatureFlagListContainer flags={flags} />;
}
