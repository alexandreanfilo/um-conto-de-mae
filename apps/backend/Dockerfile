FROM node:24.20.0-bookworm-slim AS build

RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

ENV COREPACK_HOME=/tmp/corepack
WORKDIR /workspace

COPY . .
RUN corepack enable \
    && pnpm install --frozen-lockfile \
    && pnpm --filter @story/contracts build \
    && pnpm --filter @story/backend build \
    && pnpm deploy --legacy --filter @story/backend --prod /app

FROM node:24.20.0-bookworm-slim AS runtime

RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates ffmpeg \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system story \
    && useradd --system --gid story --home-dir /app story \
    && mkdir -p /data/audio \
    && chown -R story:story /data/audio

ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=story:story /app /app
COPY --from=build --chown=story:story /workspace/apps/backend/assets/catalog /app/assets/catalog

USER story
VOLUME ["/data/audio"]
EXPOSE 3000
CMD ["node", "dist/main.js"]
