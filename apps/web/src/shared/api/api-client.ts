import { client } from '@repo/api-client';

client.setConfig({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  credentials: 'include',
});
