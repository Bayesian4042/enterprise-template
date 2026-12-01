'use client';

import { isAdmin } from '@repo/authz/roles';
import { AppHeader } from '@/features/auth/components/app-header';
import { useCurrentUser } from '@/features/users/hooks/use-current-user';

export function AppHeaderContainer() {
  const { data: user } = useCurrentUser();
  const showFlags = isAdmin(user?.role);

  return <AppHeader showFlags={showFlags} />;
}
