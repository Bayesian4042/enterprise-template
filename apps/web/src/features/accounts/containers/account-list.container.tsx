'use client';

import { AccountList } from '@/features/accounts/components/account-list';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { PageHeader } from '@/features/workspace';
import { RequestError } from '@/shared/api/request';
import { Button } from '@/shared/components/button';
import { Skeleton, StateMessage } from '@/shared/components/state-message';

export function AccountListContainer() {
  const { data: accounts, error, isPending, refetch } = useAccounts();

  return (
    <>
      <PageHeader title="Accounts" />
      {
        isPending ? (
          <div className="grid gap-3 p-4">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-32" />
          </div>
        ) : error ? (
          <StateMessage
            action={<Button onClick={() => void refetch()}>Try again</Button>}
            title="Accounts did not load"
          >
            {
              error instanceof RequestError && error.status >= 500
                ? 'The server had a problem. Your work is safe.'
                : 'Check your connection and try again.'
            }
          </StateMessage>
        ) : accounts.length === 0 ? (
          <StateMessage title="No accounts yet">
            An account appears when its first deal is handed over to delivery.
          </StateMessage>
        ) : (
          <AccountList accounts={accounts} />
        )
      }
    </>
  );
}
