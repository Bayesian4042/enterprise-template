import { useQuery } from '@tanstack/react-query';
import { accountsQueries } from '@/features/accounts/api/accounts.queries';

export function useAccounts() {
  return useQuery(accountsQueries.list());
}

export function useAccount(id: string) {
  return useQuery(accountsQueries.detail(id));
}
