import type { ConfigProps } from '../src/shared/interfaces'

export default ({ env }: ConfigProps) => ({
  connection: {
    client: env('DATABASE_CLIENT', 'postgres'),
    connection: {
      connectionString: env('DATABASE_URL'),
      host: env('POSTGRESQL_HOST', 'localhost'),
      port: env.int('DATABASE_PORT', 5432),
      database: env('POSTGRESQL_STRAPI_DATABASE', 'strapi'),
      user: env('POSTGRESQL_USER', 'strapi'),
      password: env('POSTGRESQL_PASSWORD', 'strapi'),
      ssl: env.bool('DATABASE_SSL', false) && {
        key: env('DATABASE_SSL_KEY', undefined),
        cert: env('DATABASE_SSL_CERT', undefined),
        ca: env('DATABASE_SSL_CA', undefined),
        capath: env('DATABASE_SSL_CAPATH', undefined),
        cipher: env('DATABASE_SSL_CIPHER', undefined),
        rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', true),
      },
      schema: env('DATABASE_SCHEMA', 'public'),
    },
    pool: {
      min: env.int('DATABASE_POOL_MIN', 2),
      max: env.int('DATABASE_POOL_MAX', 10),
    },
    acquireConnectionTimeout: env.int('DATABASE_CONNECTION_TIMEOUT', 60000),
  },
  settings: {
    useTypescriptMigrations: true,
  },
})
