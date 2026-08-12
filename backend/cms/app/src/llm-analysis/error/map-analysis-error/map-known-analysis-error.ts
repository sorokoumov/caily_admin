import { ProviderConfigurationError }     from '../../provider/errors'
import { ProviderEmptyResponseError }     from '../../provider/errors'
import { ProviderRequestError }           from '../../provider/errors'
import { ProviderRequestValidationError } from '../../provider/errors'
import { AppError }                       from '../app-error'
import { appErrorCodes }                  from '../app-error'
import { isAppError }                     from '../app-error'
import { analysisErrorMessages }          from '../constants'
import { mapProviderStatusCode }          from '../map-provider-status'

export const mapKnownAnalysisError = (error: unknown): AppError | null => {
  if (isAppError(error)) {
    return error
  }

  if (error instanceof ProviderRequestValidationError) {
    return new AppError({
      code: appErrorCodes.validation,
      message: error.message,
      statusCode: 400,
      logMessage: error.message,
      cause: error,
    })
  }

  if (error instanceof ProviderConfigurationError) {
    return new AppError({
      code: appErrorCodes.misconfiguration,
      message: analysisErrorMessages.serviceUnavailable,
      statusCode: 503,
      logMessage: error.message,
      cause: error,
    })
  }

  if (error instanceof ProviderEmptyResponseError) {
    return new AppError({
      code: appErrorCodes.invalidResponse,
      message: analysisErrorMessages.invalidResponse,
      statusCode: 502,
      logMessage: error.message,
      cause: error,
    })
  }

  if (error instanceof ProviderRequestError) {
    const mappedError = mapProviderStatusCode(error.statusCode)

    return new AppError({
      code: mappedError.code,
      message: mappedError.message,
      statusCode: mappedError.statusCode,
      logMessage: `${analysisErrorMessages.requestFailed}: ${error.message}`,
      cause: error,
    })
  }

  return null
}
