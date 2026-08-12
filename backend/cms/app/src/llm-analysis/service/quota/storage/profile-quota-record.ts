import type { Core }                       from '@strapi/strapi'

import type { AnalysisQuotaUsage }         from '../types'
import type { ProfileAnalysisQuotaRecord } from '../types'
import type { QuotaWindowState }           from '../types'

import { profileAnalysisQuotaColumns }     from '../constants'
import { profileCollectionName }           from '../constants'

const emptyQuotaUsage = (): AnalysisQuotaUsage => ({
  photos: 0,
  textRequests: 0,
})

const readNonNegativeInteger = (value: unknown): number => {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.floor(value)
  }

  if (typeof value === 'string') {
    const parsed = Number.parseInt(value, 10)

    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  }

  return 0
}

const readDate = (value: unknown): Date | null => {
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value : null
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value)

    return Number.isFinite(date.getTime()) ? date : null
  }

  return null
}

export const readProfileRecordId = (
  profile: ProfileAnalysisQuotaRecord
): number | string | null => {
  const { id } = profile

  return typeof id === 'number' || typeof id === 'string' ? id : null
}

export const readProfileAnalysisQuotaRecord = async (
  strapi: Core.Strapi,
  profileDocumentId: string
): Promise<ProfileAnalysisQuotaRecord | null> => {
  const profile = await strapi.db
    .connection(profileCollectionName)
    .select(
      'id',
      profileAnalysisQuotaColumns.textRequestsUsed,
      profileAnalysisQuotaColumns.photosUsed,
      profileAnalysisQuotaColumns.quotaResetAt
    )
    .where('document_id', profileDocumentId)
    .first()

  return profile && typeof profile === 'object' ? (profile as ProfileAnalysisQuotaRecord) : null
}

const readUsedQuota = (profile: ProfileAnalysisQuotaRecord): AnalysisQuotaUsage => ({
  photos: readNonNegativeInteger(profile[profileAnalysisQuotaColumns.photosUsed]),
  textRequests: readNonNegativeInteger(profile[profileAnalysisQuotaColumns.textRequestsUsed]),
})

export const readQuotaWindowState = (input: {
  now: Date
  profile: ProfileAnalysisQuotaRecord
  windowMs: number
}): QuotaWindowState => {
  const currentResetAt = readDate(input.profile[profileAnalysisQuotaColumns.quotaResetAt])

  if (!currentResetAt || currentResetAt.getTime() <= input.now.getTime()) {
    return {
      checkedAt: input.now,
      resetRequired: true,
      resetAt: new Date(input.now.getTime() + input.windowMs),
      used: emptyQuotaUsage(),
    }
  }

  return {
    checkedAt: input.now,
    resetRequired: false,
    resetAt: currentResetAt,
    used: readUsedQuota(input.profile),
  }
}
