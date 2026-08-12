import { AppError }                 from '../../../error/app-error'
import { appErrorCodes }            from '../../../error/app-error'
import { analysisErrorMessages }    from '../../../error/constants'
import { analysisQuotaLogMessages } from '../constants'

export const createProfileNotFoundError = (profileDocumentId: string): AppError =>
  new AppError({
    code: appErrorCodes.validation,
    message: 'Profile was not found for AI analysis',
    statusCode: 400,
    logMessage: `${analysisQuotaLogMessages.profileNotFound}: profileDocumentId=${profileDocumentId}`,
  })

export const createReservationConflictError = (profileDocumentId: string): AppError =>
  new AppError({
    code: appErrorCodes.providerUnavailable,
    message: analysisErrorMessages.serviceBusy,
    statusCode: 503,
    logMessage: `${analysisQuotaLogMessages.reservationConflict}: profileDocumentId=${profileDocumentId}`,
  })
