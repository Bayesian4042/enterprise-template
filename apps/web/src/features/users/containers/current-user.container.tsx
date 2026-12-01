'use client';

import { RequestError } from '@/shared/api/request';
import { RequestStatus } from '@/shared/components/request-status';
import { UserCard } from '@/features/users/components/user-card';
import { useCurrentUser } from '@/features/users/hooks/use-current-user';

export function CurrentUserContainer() {
  const { data: user, error, isPending } = useCurrentUser();

  if (isPending) return <RequestStatus message="Loading your profile…" />;

  if (error instanceof RequestError && error.status === 401) {
    return <RequestStatus message="You are not signed in." />;
  }

  if (error) return <RequestStatus message="Could not load your profile." />;

  return <UserCard user={user} />;
}
