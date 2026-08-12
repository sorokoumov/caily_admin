import type { ConfigProps } from '../src/shared/interfaces'

export default ({ env }: ConfigProps) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
  logger: {
    config: {
      level: process.env.LOG_LEVEL ?? 'debug',
    },
  },
})
