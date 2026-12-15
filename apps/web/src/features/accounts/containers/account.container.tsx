'use client';

import Link from 'next/link';
import { AccountOverview } from '@/features/accounts/components/account-overview';
import { useAccount } from '@/features/accounts/hooks/use-accounts';
import { PageHeader, PageNav } from '@/features/workspace';
import { RequestError } from '@/shared/api/request';
import { Button } from '@/shared/components/button';
import { AccountMark } from '@/shared/components/project-mark';
import { Skeleton, StateMessage } from '@/shared/components/state-message';

export function AccountContainer({ accountId }: { accountId: string }) {
  const { data: account, error, isPending, refetch } = useAccount(accountId);

  const crumbs = account?.clientView
    ? [{ label: account.name }]
    : [
        { label: 'Accounts', href: '/accounts' },
        {
          label: account?.name ?? 'Account',
          icon: account ? (
            <AccountMark
              id={account.id}
              name={account.name}
            />
          ) : undefined,
        },
      ];

  return (
    <>
      <PageHeader title={account?.name ?? 'Account'} />
      <PageNav crumbs={crumbs} />
      {
        isPending ? (
          <div className="grid gap-4 p-6">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-28" />
            <Skeleton className="h-48" />
          </div>
        ) : error ? (
          error instanceof RequestError && error.status === 404 ? (
            <StateMessage
              action={
                <Link
                  className="text-primary underline-offset-4 hover:underline"
                  href="/accounts"
                >
                  See your accounts
                </Link>
              }
              title="Account not found"
            >
              It may have been removed, or you may not have access.
            </StateMessage>
          ) : (
            <StateMessage
              action={<Button onClick={() => void refetch()}>Try again</Button>}
              title="The account did not load"
            >
              Check your connection and try again.
            </StateMessage>
          )
        ) : (
          <AccountOverview account={account} />
        )
      }
    </>
  );
}
