import { AppError }               from '../app-error'
import { appErrorCodes }          from '../app-error'
import { analysisErrorMessages }  from '../constants'
import { getUnknownErrorMessage } from './get-unknown-error-message'
import { mapKnownAnalysisError }  from './map-known-analysis-error'

export const mapAnalysisError = (error: unknown): AppError => {
  const mappedError = mapKnownAnalysisError(error)

  if (mappedError) {
    return mappedError
  }

  return new AppError({
    code: appErrorCodes.internal,
    message: analysisErrorMessages.serviceUnavailable,
    statusCode: 503,
    logMessage: getUnknownErrorMessage(error),
    cause: error,
  })
}
