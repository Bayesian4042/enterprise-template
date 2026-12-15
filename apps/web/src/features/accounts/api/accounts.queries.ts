import { queryOptions } from '@tanstack/react-query';
import {
  accountsFind,
  accountsList,
  type AccountDto,
  type AccountSummaryDto,
} from '@repo/api-client';
import type {
  Account,
  AccountSummary,
} from '@/features/accounts/model/account';
import { request } from '@/shared/api/request';
import '@/shared/api/api-client';

export const accountKeys = {
  all: ['accounts'] as const,
  list: () => [...accountKeys.all, 'list'] as const,
  detail: (id: string) => [...accountKeys.all, 'detail', id] as const,
};

function toSummary(dto: AccountSummaryDto): AccountSummary {
  return dto;
}

function toAccount(dto: AccountDto): Account {
  return dto;
}

export const accountsQueries = {
  list: () =>
    queryOptions({
      queryKey: accountKeys.list(),
      queryFn: ({ signal }) =>
        request(async () => (await accountsList({ signal })).map(toSummary)),
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: accountKeys.detail(id),
      queryFn: ({ signal }) =>
        request(async () => toAccount(await accountsFind(id, { signal }))),
    }),
};
