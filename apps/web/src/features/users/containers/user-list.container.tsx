'use client';

import { RequestError } from '@/shared/api/request';
import { RequestStatus } from '@/shared/components/request-status';
import { UserList } from '@/features/users/components/user-list';
import { useUsers } from '@/features/users/hooks/use-users';

export function UserListContainer() {
  const { data: users, error, isPending } = useUsers();

  if (isPending) return <RequestStatus message="Loading users…" />;

  if (
    error instanceof RequestError &&
    (error.status === 401 || error.status === 403)
  ) {
    return <RequestStatus message="Only admins can see all users." />;
  }

  if (error) return <RequestStatus message="Could not load users." />;

  return <UserList users={users} />;
}
