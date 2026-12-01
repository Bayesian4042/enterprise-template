# @repo/api-client

Generated from the Nest server. Do not edit `src/generated`.

`pnpm openapi:generate` builds the server, writes `apps/server/openapi.json` from the Swagger CLI plugin, then runs Hey API. This package exports the fetch functions (`usersList`, `usersMe`, `usersFindOne`), their TanStack Query options, and the response types (`UserDto`).

The web app sets the shared client's base URL and credentials before those functions run, and maps `UserDto` to a feature type in that feature's `api/` folder. The server does not import this package.
