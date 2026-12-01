# @repo/api-client

Generated from the Nest server. Do not edit `src/generated`.

`pnpm openapi:generate` builds the server, writes `apps/server/openapi.json` from the Swagger CLI plugin, then runs Orval. This package exports the fetch functions (`usersList`, `usersMe`, `usersFindOne`, `featureFlagsList`, `featureFlagsUpdate`), `configureClient`, and the response types (`UserDto`, `FeatureFlagDto`).

The web app calls `configureClient` with the base URL and credentials before those functions run, and maps DTOs to a feature type in that feature's `api/` folder. The server does not import this package.
