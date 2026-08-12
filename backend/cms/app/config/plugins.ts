import type { ConfigProps } from '../src/shared/interfaces'

const parseOrigins = (value: Array<string> | string | undefined): Array<string> => {
  const normalized: Array<string> = Array.isArray(value) ? value : String(value ?? '').split(',')

  return normalized
    .map((origin: string) => origin.trim())
    .filter((origin: string) => Boolean(origin))
}

const isStrapiBuildCommand = (): boolean =>
  process.argv.some((argument: string) => argument === 'build')
const isDevelopmentEnvironment = (nodeEnv: string | undefined): boolean => nodeEnv === 'development'
const graphqlJsonBodyLimit = '16mb'

export default ({ env }: ConfigProps) => {
  const allowedOrigins = parseOrigins(env('CORS_ORIGINS', 'http://localhost:3000'))
  const isDevelopment = isDevelopmentEnvironment(env('NODE_ENV', 'development'))
  const graphqlLandingPageEnabled = env.bool('GRAPHQL_LANDING_PAGE_ENABLED', isDevelopment)
  const graphqlIntrospectionEnabled = env.bool('GRAPHQL_INTROSPECTION_ENABLED', isDevelopment)
  const jwtSecret = env('JWT_SECRET')
  let resolvedJwtSecret: string | undefined

  if (typeof jwtSecret === 'string' && jwtSecret.trim()) {
    resolvedJwtSecret = jwtSecret
  } else if (isStrapiBuildCommand()) {
    resolvedJwtSecret = 'build-time-jwt-secret'
  }

  if (!resolvedJwtSecret) {
    throw new Error('JWT_SECRET is required')
  }

  return {
    'users-permissions': {
      config: {
        jwtSecret: resolvedJwtSecret,
      },
    },
    graphql: {
      enabled: true,
      config: {
        auth: true,
        endpoint: '/graphql',
        landingPage: graphqlLandingPageEnabled,
        apolloServer: {
          bodyParserConfig: {
            jsonLimit: graphqlJsonBodyLimit,
          },
          introspection: graphqlIntrospectionEnabled,
          cors: {
            origin: allowedOrigins,
            credentials: true,
          },
        },
      },
    },
  }
}
