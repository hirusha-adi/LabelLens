# Builds the website, then serves the static files with Caddy on port 3000.

FROM node:24-alpine AS build
WORKDIR /app
RUN npm install --global pnpm@11
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# Set when the Android app has a published F-Droid listing.
ARG VITE_FDROID_URL
RUN pnpm exec vite build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 3000
