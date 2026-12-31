# Stage 1: Dependency Installation & Build
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package management files first to maximize Docker layer caching
COPY package.json package-lock.json turbo.json ./
COPY apps/api/package.json ./apps/api/
COPY apps/solarSystem/package.json ./apps/solarSystem/
COPY packages/shared-ui/package.json ./packages/shared-ui/
COPY packages/core-logic/package.json ./packages/core-logic/

# Install dependencies
RUN npm install

# Copy the rest of the monorepo source code
COPY . .

# Build all workspaces (apps/api dist + apps/solarSystem Expo web dist)
RUN npm run build

# Stage 2: Unified Node.js API + Static Web Server (SQLite on /data)
FROM node:22-alpine AS runner

WORKDIR /app

# Verify built-in node:sqlite is available in this runtime
RUN node -e "import('node:sqlite').then((m) => { if (!m.DatabaseSync) throw new Error('DatabaseSync missing'); })"

# Copy compiled API server and exported static web bundle
COPY --from=builder /app/apps/api/dist /app/dist
COPY --from=builder /app/apps/solarSystem/dist /app/public

# Ensure persistent SQLite volume directory exists
RUN mkdir -p /data

ENV NODE_ENV=production
ENV PORT=80
ENV STATIC_DIR=/app/public
ENV DB_PATH=/data/sols-science-hub.db

EXPOSE 80

CMD ["node", "/app/dist/index.js"]
