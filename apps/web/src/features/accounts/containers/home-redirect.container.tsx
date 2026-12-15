'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { Skeleton } from '@/shared/components/state-message';

export function HomeRedirectContainer() {
  const router = useRouter();
  const { data: accounts, isPending } = useAccounts();

  useEffect(() => {
    if (isPending) {
      return;
    }

    const own = accounts?.find(
      (account: { clientView: any }) => account.clientView,
    );

    router.replace(own ? `/accounts/${own.id}` : '/projects');
  }, [accounts, isPending, router]);

  return (
    <div className="grid gap-3 p-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-32" />
    </div>
  );
}
