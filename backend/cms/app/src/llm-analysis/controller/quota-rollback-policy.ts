import { AppError }                       from '../error/app-error'
import { ProviderConfigurationError }     from '../provider/errors/configuration'
import { ProviderRequestValidationError } from '../provider/errors/request-validation'
import { appErrorCodes }                  from '../error/app-error'

export const shouldRollbackReservation = (error: unknown): boolean => {
  if (
    error instanceof ProviderRequestValidationError ||
    error instanceof ProviderConfigurationError
  ) {
    return true
  }

  if (error instanceof AppError) {
    return error.statusCode < 500 || error.code === appErrorCodes.misconfiguration
  }

  return false
}
