// In dev these resolve to the Vite proxy paths (see vite.config.ts). In
// production they are overridden by build-time env vars pointing at the
// deployed CMS and auth gateway.
export const cmsGraphQLEndpoint =
  import.meta.env.VITE_CMS_GRAPHQL_URL ?? '/api/cms'

export const authGatewayEndpoint =
  import.meta.env.VITE_AUTH_GATEWAY_URL ?? '/api/auth-gateway'
