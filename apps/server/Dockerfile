# syntax=docker/dockerfile:1
# Build from the repo root: docker build -f apps/server/Dockerfile -t server .

FROM node:26.13.0-slim@sha256:5adad64f9a1fca2d51972caa65983634c8a774eb300d72b20f7f2a0f60368072 AS base
RUN npm install --global --ignore-scripts pnpm@12.16.1 turbo@2.11.13 \
    && node "$(npm root --global)/pnpm/install.js"
WORKDIR /app

FROM base AS prune
COPY . .
RUN turbo prune server --docker

FROM base AS build
COPY --from=prune /app/out/json/ .

RUN --mount=type=cache,id=pnpm-store,target=/pnpm-store \
    pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm-store
COPY --from=prune /app/out/full/ .
RUN turbo run build --filter=server
RUN --mount=type=cache,id=pnpm-store,target=/pnpm-store \
    pnpm deploy --filter=server --prod --ignore-scripts --store-dir /pnpm-store /prod/server

FROM node:26.13.0-slim@sha256:5adad64f9a1fca2d51972caa65983634c8a774eb300d72b20f7f2a0f60368072 AS run
ENV NODE_ENV=production
ENV PORT=4000
WORKDIR /app
COPY --from=build --chown=node:node /prod/server .
USER node
EXPOSE 4000
CMD ["node", "dist/main.js"]
