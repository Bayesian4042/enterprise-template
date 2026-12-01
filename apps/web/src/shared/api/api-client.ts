import { configureClient } from '@repo/api-client';

configureClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  credentials: 'include',
});
