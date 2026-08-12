import { AppError }              from '../../error'
import { appErrorCodes }         from '../../error'
import { analysisErrorMessages } from '../../error/constants'

export const createServiceBusyError = (logMessage: string): AppError =>
  new AppError({
    code: appErrorCodes.providerRateLimit,
    message: analysisErrorMessages.serviceBusy,
    statusCode: 429,
    logMessage,
  })
