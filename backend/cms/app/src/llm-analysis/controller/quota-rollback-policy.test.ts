import { describe }                       from 'vitest'
import { expect }                         from 'vitest'
import { it }                             from 'vitest'

import { AppError }                       from '../error/app-error'
import { ProviderConfigurationError }     from '../provider/errors/configuration'
import { ProviderRequestError }           from '../provider/errors/request'
import { ProviderRequestValidationError } from '../provider/errors/request-validation'
import { appErrorCodes }                  from '../error/app-error'
import { shouldRollbackReservation }      from './quota-rollback-policy'

describe('shouldRollbackReservation', () => {
  it('returns true for pre-provider validation/configuration errors', () => {
    expect(shouldRollbackReservation(new ProviderRequestValidationError('validation failed'))).toBe(
      true
    )
    expect(shouldRollbackReservation(new ProviderConfigurationError('misconfigured'))).toBe(true)
  })

  it('returns false for provider request errors after request was sent', () => {
    expect(shouldRollbackReservation(new ProviderRequestError('provider unavailable', 503))).toBe(
      false
    )
  })

  it('returns false for invalid-response app errors', () => {
    const error = new AppError({
      code: appErrorCodes.invalidResponse,
      message: 'invalid response',
      statusCode: 502,
    })

    expect(shouldRollbackReservation(error)).toBe(false)
  })

  it('returns true for misconfiguration app errors before provider request', () => {
    const error = new AppError({
      code: appErrorCodes.misconfiguration,
      message: 'misconfigured',
      statusCode: 503,
    })

    expect(shouldRollbackReservation(error)).toBe(true)
  })

  it('returns false for provider unavailable app errors after provider request', () => {
    const error = new AppError({
      code: appErrorCodes.providerUnavailable,
      message: 'provider unavailable',
      statusCode: 503,
    })

    expect(shouldRollbackReservation(error)).toBe(false)
  })
})
