import type { Core }                   from '@strapi/strapi'

import type { AnalysisQuotaUsage }     from '../types'
import type { QuotaWindowState }       from '../types'

import { profileAnalysisQuotaColumns } from '../constants'
import { profileCollectionName }       from '../constants'

export const reserveQuotaForRecord = async (input: {
  profileId: number | string
  quotaWindow: QuotaWindowState
  strapi: Core.Strapi
  usage: AnalysisQuotaUsage
}): Promise<boolean> => {
  const { profileId, quotaWindow, strapi, usage } = input
  const query = strapi.db.connection(profileCollectionName).where({ id: profileId })

  if (quotaWindow.resetRequired) {
    query.whereRaw('(?? IS NULL OR ?? <= ?)', [
      profileAnalysisQuotaColumns.quotaResetAt,
      profileAnalysisQuotaColumns.quotaResetAt,
      quotaWindow.checkedAt,
    ])
  } else {
    query
      .whereRaw('COALESCE(??, 0) = ?', [
        profileAnalysisQuotaColumns.textRequestsUsed,
        quotaWindow.used.textRequests,
      ])
      .whereRaw('COALESCE(??, 0) = ?', [
        profileAnalysisQuotaColumns.photosUsed,
        quotaWindow.used.photos,
      ])
  }

  const updatedRows = await query.update({
    [profileAnalysisQuotaColumns.textRequestsUsed]:
      quotaWindow.used.textRequests + usage.textRequests,
    [profileAnalysisQuotaColumns.photosUsed]: quotaWindow.used.photos + usage.photos,
    [profileAnalysisQuotaColumns.quotaResetAt]: quotaWindow.resetAt,
  })

  return Number(updatedRows) > 0
}

export const rollbackQuotaReservation = async (input: {
  expectedResetAt: Date
  profileId: number | string
  strapi: Core.Strapi
  usage: AnalysisQuotaUsage
}): Promise<void> => {
  const { expectedResetAt, profileId, strapi, usage } = input
  const { connection } = strapi.db

  await connection(profileCollectionName)
    .where({ id: profileId })
    .where(profileAnalysisQuotaColumns.quotaResetAt, expectedResetAt)
    .update({
      [profileAnalysisQuotaColumns.textRequestsUsed]: connection.raw(
        'CASE WHEN COALESCE(??, 0) >= ? THEN COALESCE(??, 0) - ? ELSE 0 END',
        [
          profileAnalysisQuotaColumns.textRequestsUsed,
          usage.textRequests,
          profileAnalysisQuotaColumns.textRequestsUsed,
          usage.textRequests,
        ]
      ),
      [profileAnalysisQuotaColumns.photosUsed]: connection.raw(
        'CASE WHEN COALESCE(??, 0) >= ? THEN COALESCE(??, 0) - ? ELSE 0 END',
        [
          profileAnalysisQuotaColumns.photosUsed,
          usage.photos,
          profileAnalysisQuotaColumns.photosUsed,
          usage.photos,
        ]
      ),
    })
}
