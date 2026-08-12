# Build the expert SPA and serve the static bundle with nginx under /experts/.
FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY package.json yarn.lock .yarnrc.yml ./
RUN corepack enable && corepack yarn install --immutable

COPY . .
# Point the bundle at the deployed CMS and auth gateway. Override at build time.
ARG VITE_CMS_GRAPHQL_URL
ARG VITE_AUTH_GATEWAY_URL
RUN corepack yarn build

FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html/experts
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
