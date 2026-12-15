import type { Metadata } from 'next';
import { AccountListContainer } from '@/features/accounts';

export const metadata: Metadata = { title: 'Accounts' };

export default function AccountsPage() {
  return <AccountListContainer />;
}
