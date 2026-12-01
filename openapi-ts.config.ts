import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: './apps/server/openapi.json',
  output: {
    path: './packages/api-client/src/generated',
  },
  plugins: [
    '@hey-api/client-fetch',
    {
      name: '@tanstack/react-query',
      queryOptions: true,
      useQuery: false,
    },
  ],
});
