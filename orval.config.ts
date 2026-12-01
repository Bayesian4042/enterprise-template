import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: './apps/server/openapi.json',
    output: {
      mode: 'tags-split',
      target: './packages/api-client/src/generated/endpoints.ts',
      schemas: './packages/api-client/src/generated/model',
      client: 'fetch',
      clean: true,
      override: {
        fetch: {
          includeHttpResponseReturnType: false,
        },
        mutator: {
          path: './packages/api-client/src/custom-fetch.ts',
          name: 'customFetch',
        },
      },
    },
  },
});
