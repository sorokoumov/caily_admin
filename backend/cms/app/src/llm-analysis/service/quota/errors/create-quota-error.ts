import type { AnalysisQuotaUsage } from '../types'

import { AppError }                from '../../../error/app-error'
import { appErrorCodes }           from '../../../error/app-error'
import { analysisErrorMessages }   from '../../../error/constants'

export const createAnalysisQuotaExceededError = (input: {
  limits: AnalysisQuotaUsage
  profileDocumentId: string
  used: AnalysisQuotaUsage
}): AppError =>
  new AppError({
    code: appErrorCodes.quotaExceeded,
    message: analysisErrorMessages.quotaExceeded,
    statusCode: 429,
    logMessage:
      `AI analysis quota exceeded for profileDocumentId=${input.profileDocumentId} ` +
      `textRequests=${input.used.textRequests}/${input.limits.textRequests} ` +
      `photos=${input.used.photos}/${input.limits.photos}`,
  })
