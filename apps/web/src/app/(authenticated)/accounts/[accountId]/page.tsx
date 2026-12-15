import type { Metadata } from 'next';
import { AccountContainer } from '@/features/accounts';

export const metadata: Metadata = { title: 'Account' };

export default async function AccountPage({
  params,
}: PageProps<'/accounts/[accountId]'>) {
  const { accountId } = await params;

  return <AccountContainer accountId={accountId} />;
}
