import { queryOptions } from '@tanstack/react-query';
import {
  usersFindOne,
  usersList,
  usersMe,
  type UserDto,
} from '@repo/api-client';
import type { User } from '@/features/users/model/user';
import { request } from '@/shared/api/request';
import '@/shared/api/api-client';

export const userKeys = {
  all: ['users'] as const,
  list: () => [...userKeys.all, 'list'] as const,
  me: () => [...userKeys.all, 'me'] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
};

function toUser(response: UserDto): User {
  const { id, name, email, role, emailVerified } = response;

  return { id, name, email, role, emailVerified };
}

export const usersQueries = {
  list: () =>
    queryOptions({
      queryKey: userKeys.list(),
      queryFn: ({ signal }) =>
        request(async () => {
          const data = await usersList({ signal });

          return data.map(toUser);
        }),
    }),
  me: () =>
    queryOptions({
      queryKey: userKeys.me(),
      queryFn: ({ signal }) =>
        request(async () => {
          const data = await usersMe({ signal });

          return toUser(data);
        }),
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: userKeys.detail(id),
      queryFn: ({ signal }) =>
        request(async () => {
          const data = await usersFindOne(id, { signal });

          return toUser(data);
        }),
    }),
};
