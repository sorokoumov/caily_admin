import type { ConfigProps } from '../src/shared/interfaces'

const parseOrigins = (value: Array<string> | string | undefined): Array<string> => {
  const normalized: Array<string> = Array.isArray(value) ? value : String(value ?? '').split(',')

  return normalized
    .map((origin: string) => origin.trim())
    .filter((origin: string) => Boolean(origin))
}

export default ({ env }: ConfigProps) => {
  const allowedOrigins = parseOrigins(env('CORS_ORIGINS', 'http://localhost:3000'))

  return [
    'strapi::logger',
    'strapi::errors',
    'strapi::poweredBy',
    'strapi::query',
    'strapi::body',
    'strapi::session',
    'strapi::favicon',
    'strapi::public',
    {
      name: 'strapi::cors',
      config: {
        origin: allowedOrigins,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        headers: ['Content-Type', 'Authorization', 'Cookie'],
        credentials: true,
        maxAge: 86400,
      },
    },
    {
      name: 'strapi::security',
      config: {
        contentSecurityPolicy: {
          useDefaults: true,
          directives: {
            'connect-src': [
              "'self'",
              'https:',
              'apollo-server-landing-page.cdn.apollographql.com',
              ...allowedOrigins,
            ],
            'img-src': [
              "'self'",
              'data:',
              'blob:',
              'apollo-server-landing-page.cdn.apollographql.com',
              ...allowedOrigins,
              'storage.yandexcloud.net',
              '*.storage.yandexcloud.net',
            ],
            'script-src': [
              "'self'",
              "'unsafe-inline'",
              'apollo-server-landing-page.cdn.apollographql.com',
              ...allowedOrigins,
            ],
            'style-src': [
              "'self'",
              "'unsafe-inline'",
              'apollo-server-landing-page.cdn.apollographql.com',
              ...allowedOrigins,
            ],
            'frame-src': ['sandbox.embed.apollographql.com', ...allowedOrigins],
          },
        },
      },
    },
  ]
}
