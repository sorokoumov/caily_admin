FROM node:22-bookworm-slim AS build

WORKDIR /workspace

ENV GOMAXPROCS=1
ENV YARN_NODE_LINKER=node-modules

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn ./.yarn
COPY backend/cms/app/package.json ./backend/cms/app/package.json

RUN ./.yarn/releases/yarn-remote.mjs workspaces focus @cms/app-entrypoint

COPY backend/cms/app ./backend/cms/app

RUN ./.yarn/releases/yarn-remote.mjs workspace @cms/app-entrypoint build

FROM node:22-bookworm-slim AS production-deps

WORKDIR /workspace

ENV NODE_ENV=production
ENV YARN_NODE_LINKER=node-modules

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn ./.yarn
COPY backend/cms/app/package.json ./backend/cms/app/package.json

RUN ./.yarn/releases/yarn-remote.mjs workspaces focus @cms/app-entrypoint --production
RUN find /workspace/node_modules -type f -name '*.map' -delete

FROM node:22-bookworm-slim AS runtime

WORKDIR /workspace/backend/cms/app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=1337
ENV YARN_NODE_LINKER=node-modules

COPY --from=production-deps /workspace/package.json /workspace/yarn.lock /workspace/.yarnrc.yml /workspace/
COPY --from=production-deps /workspace/.yarn /workspace/.yarn
COPY --from=production-deps /workspace/node_modules /workspace/node_modules
COPY --from=production-deps /workspace/backend/cms/app/package.json /workspace/backend/cms/app/package.json

COPY --from=build /workspace/backend/cms/app/config /workspace/backend/cms/app/config
COPY --from=build /workspace/backend/cms/app/database /workspace/backend/cms/app/database
COPY --from=build /workspace/backend/cms/app/dist /workspace/backend/cms/app/dist
COPY --from=build /workspace/backend/cms/app/public /workspace/backend/cms/app/public
COPY --from=build /workspace/backend/cms/app/src /workspace/backend/cms/app/src
COPY --from=build /workspace/backend/cms/app/favicon.png /workspace/backend/cms/app/favicon.png
COPY --from=build /workspace/backend/cms/app/tsconfig.json /workspace/backend/cms/app/tsconfig.json

EXPOSE 1337

CMD ["node", "/workspace/.yarn/releases/yarn-remote.mjs", "start-image"]
