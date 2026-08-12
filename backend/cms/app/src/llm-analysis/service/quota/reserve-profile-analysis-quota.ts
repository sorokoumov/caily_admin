import type { Core }                        from '@strapi/strapi'

import type { AnalysisQuotaReservation }    from './types'
import type { AnalysisQuotaUsage }          from './types'

import { AppError }                         from '../../error/app-error'
import { appErrorCodes }                    from '../../error/app-error'
import { normalizeString }                  from '../../utils'
import { createAnalysisQuotaExceededError } from './errors/create-quota-error'
import { createProfileNotFoundError }       from './errors/reservation-errors'
import { createReservationConflictError }   from './errors/reservation-errors'
import { readAnalysisPhotoLimit }           from './limits/read-limits'
import { readAnalysisQuotaWindowMs }        from './limits/read-limits'
import { readAnalysisTextRequestLimit }     from './limits/read-limits'
import { hasQuota }                         from './policy/has-quota'
import { readProfileAnalysisQuotaRecord }   from './storage/profile-quota-record'
import { readProfileRecordId }              from './storage/profile-quota-record'
import { readQuotaWindowState }             from './storage/profile-quota-record'
import { rollbackQuotaReservation }         from './storage/quota-reservation-storage'
import { reserveQuotaForRecord }            from './storage/quota-reservation-storage'

const maxReservationAttempts = 5

export const reserveProfileAnalysisQuota = async (input: {
  profileDocumentId: string | null | undefined
  strapi: Core.Strapi
  usage: AnalysisQuotaUsage
}): Promise<AnalysisQuotaReservation | null> => {
  const profileDocumentId = normalizeString(input.profileDocumentId)

  if (!profileDocumentId) {
    throw new AppError({
      code: appErrorCodes.validation,
      message: 'profileDocumentId is required for AI analysis',
      statusCode: 400,
    })
  }

  if (input.usage.textRequests === 0 && input.usage.photos === 0) {
    return null
  }

  const limits: AnalysisQuotaUsage = {
    photos: readAnalysisPhotoLimit(),
    textRequests: readAnalysisTextRequestLimit(),
  }
  const windowMs = readAnalysisQuotaWindowMs()

  const tryReserve = async (attempt: number): Promise<AnalysisQuotaReservation> => {
    if (attempt >= maxReservationAttempts) {
      throw createReservationConflictError(profileDocumentId)
    }

    const profile = await readProfileAnalysisQuotaRecord(input.strapi, profileDocumentId)
    if (!profile) {
      throw createProfileNotFoundError(profileDocumentId)
    }

    const profileId = readProfileRecordId(profile)

    if (profileId === null) {
      throw createProfileNotFoundError(profileDocumentId)
    }

    const quotaWindow = readQuotaWindowState({
      now: new Date(),
      profile,
      windowMs,
    })

    if (!hasQuota({ limits, usage: input.usage, used: quotaWindow.used })) {
      throw createAnalysisQuotaExceededError({ limits, profileDocumentId, used: quotaWindow.used })
    }

    const reserved = await reserveQuotaForRecord({
      profileId,
      quotaWindow,
      strapi: input.strapi,
      usage: input.usage,
    })

    if (reserved) {
      let rolledBack = false
      const expectedResetAt = new Date(quotaWindow.resetAt)

      return {
        rollback: async () => {
          if (rolledBack) {
            return
          }

          rolledBack = true
          await rollbackQuotaReservation({
            expectedResetAt,
            profileId,
            strapi: input.strapi,
            usage: input.usage,
          })
        },
      }
    }

    return tryReserve(attempt + 1)
  }

  return tryReserve(0)
}
