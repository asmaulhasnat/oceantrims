FROM node:22-bookworm-slim AS build

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ARG NEXT_PUBLIC_BASE_PATH=/oceanstrims
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
RUN npm ci

COPY . .
# Client generation needs a URL, but does not connect to a database at build time.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build npm run db:generate \
    && npm run build -w @ocean-trims/api \
    && npm run build -w @ocean-trims/web -- --webpack

FROM node:22-bookworm-slim AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ARG NEXT_PUBLIC_BASE_PATH=/oceanstrims
ENV NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    API_URL=http://127.0.0.1:3001

# Keep the Prisma CLI and bootstrap tools available for production administration.
COPY --from=build --chown=node:node /app /app
# Uploads are written under the web app's public directory at runtime.
RUN mkdir -p /app/apps/web/public/images/products /app/apps/web/public/images/site \
    && chown node:node /app/apps/web/public/images /app/apps/web/public/images/products /app/apps/web/public/images/site
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/api/health', {signal: AbortSignal.timeout(8000)}).then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "scripts/start-production.mjs"]
