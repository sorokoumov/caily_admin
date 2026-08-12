import type { Core }               from '@strapi/strapi'

import type { ExpertAreaContext }  from '../controller/interfaces'
import type { ExpertRecord }       from '../controller/interfaces'
import type { KratosSession }      from '../controller/interfaces'

import { expertAreaErrors }        from '../config/constants'
import { kratosPublicUrlDefault }  from '../config/constants'
import { kratosPublicUrlEnvName }  from '../config/constants'
import { sessionTokenHeaderName }  from '../config/constants'
import { whoamiCacheTtlMs }        from '../config/constants'
import { whoamiRequestTimeoutMs }  from '../config/constants'
import { createExpertAreaError }   from '../error'

interface WhoamiCacheEntry {
  expiresAt: number
  session: KratosSession
}

const whoamiCache = new Map<string, WhoamiCacheEntry>()

const resolveKratosPublicUrl = (): string => {
  const configured = process.env[kratosPublicUrlEnvName]

  return configured && configured.trim().length > 0 ? configured.trim() : kratosPublicUrlDefault
}

const readHeader = (
  headers: Record<string, string | string[] | undefined> | undefined,
  name: string
): string | null => {
  const value = headers?.[name]

  if (Array.isArray(value)) {
    return value[0] ?? null
  }

  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

export const readSessionToken = (context: ExpertAreaContext): string | null => {
  const headers = context.koaContext?.request?.headers ?? context.http?.headers

  return readHeader(headers, sessionTokenHeaderName)
}

const evictExpiredWhoamiEntries = (now: number): void => {
  for (const [token, entry] of whoamiCache) {
    if (entry.expiresAt <= now) {
      whoamiCache.delete(token)
    }
  }
}

export const clearWhoamiCache = (): void => {
  whoamiCache.clear()
}

export const fetchKratosSession = async (sessionToken: string): Promise<KratosSession | null> => {
  const now = Date.now()

  evictExpiredWhoamiEntries(now)

  const cached = whoamiCache.get(sessionToken)

  if (cached && cached.expiresAt > now) {
    return cached.session
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), whoamiRequestTimeoutMs)

  try {
    const response = await fetch(`${resolveKratosPublicUrl()}/sessions/whoami`, {
      headers: {
        'X-Session-Token': sessionToken,
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      return null
    }

    const session = (await response.json()) as KratosSession

    if (!session?.identity?.id) {
      return null
    }

    whoamiCache.set(sessionToken, {
      expiresAt: now + whoamiCacheTtlMs,
      session,
    })

    return session
  } finally {
    clearTimeout(timeout)
  }
}

export const findExpertByIdentityId = async (
  strapi: Core.Strapi,
  kratosIdentityId: string
): Promise<ExpertRecord | null> => {
  const expert = await strapi.documents('api::expert.expert').findFirst({
    filters: {
      kratosIdentityId,
    },
  })

  return (expert as ExpertRecord | null) ?? null
}

export interface RequireSessionResult {
  session: KratosSession
}

export const requireSession = async (
  context: ExpertAreaContext
): Promise<RequireSessionResult> => {
  const sessionToken = readSessionToken(context)

  if (!sessionToken) {
    throw createExpertAreaError(expertAreaErrors.authRequired)
  }

  const session = await fetchKratosSession(sessionToken)

  if (!session) {
    throw createExpertAreaError(expertAreaErrors.authRequired)
  }

  return { session }
}

export interface RequireExpertResult {
  expert: ExpertRecord
  session: KratosSession
}

export const requireExpert = async (
  strapi: Core.Strapi,
  context: ExpertAreaContext
): Promise<RequireExpertResult> => {
  const { session } = await requireSession(context)
  const expert = await findExpertByIdentityId(strapi, session.identity.id)

  if (!expert) {
    throw createExpertAreaError(expertAreaErrors.expertNotRegistered)
  }

  return { expert, session }
}

export const requireOwnedProfile = async (
  strapi: Core.Strapi,
  expertDocumentId: string,
  profileDocumentId: string
): Promise<{ documentId: string }> => {
  const profile = await strapi.documents('api::profile.profile').findFirst({
    filters: {
      documentId: profileDocumentId,
      expert: {
        documentId: expertDocumentId,
      },
    },
  })

  if (!profile) {
    throw createExpertAreaError(expertAreaErrors.profileNotOwned)
  }

  return { documentId: profile.documentId }
}

export const requireApiTokenAuth = (context: ExpertAreaContext): void => {
  const strategyName = context.state?.auth?.strategy?.name

  if (strategyName !== 'api-token') {
    throw createExpertAreaError(expertAreaErrors.apiTokenRequired)
  }
}
