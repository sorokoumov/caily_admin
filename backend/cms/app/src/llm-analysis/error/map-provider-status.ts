import { AppError }              from './app-error'
import { appErrorCodes }         from './app-error'
import { analysisErrorMessages } from './constants'

export const mapProviderStatusCode = (statusCode: number | null): AppError => {
  if (statusCode === 429) {
    return new AppError({
      code: appErrorCodes.providerRateLimit,
      message: analysisErrorMessages.serviceBusy,
      statusCode: 429,
      logMessage: analysisErrorMessages.requestFailed,
    })
  }

  if (
    statusCode === 400 ||
    statusCode === 401 ||
    statusCode === 403 ||
    statusCode === 404 ||
    statusCode === 422
  ) {
    return new AppError({
      code: appErrorCodes.misconfiguration,
      message: analysisErrorMessages.serviceUnavailable,
      statusCode: 503,
      logMessage: analysisErrorMessages.requestFailed,
    })
  }

  if (
    statusCode === 408 ||
    statusCode === 409 ||
    (typeof statusCode === 'number' && statusCode >= 500)
  ) {
    return new AppError({
      code: appErrorCodes.providerUnavailable,
      message: analysisErrorMessages.serviceUnavailable,
      statusCode: 503,
      logMessage: analysisErrorMessages.requestFailed,
    })
  }

  return new AppError({
    code: appErrorCodes.internal,
    message: analysisErrorMessages.serviceUnavailable,
    statusCode: 503,
    logMessage: analysisErrorMessages.requestFailed,
  })
}
