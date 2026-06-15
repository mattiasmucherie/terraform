# Multi-stage build: build the SvelteKit (adapter-node) app, then run it.
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# SvelteKit's build-time analyse step loads the db module, which requires
# DATABASE_URL. Provide a throwaway value just for the build; the real one is
# injected at runtime via env_file and never lives in this build stage.
RUN DATABASE_URL="file:build-placeholder.db" npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/build ./build
EXPOSE 3003
CMD ["node", "build/index.js"]
