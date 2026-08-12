export const appErrorCodes = {
  internal: 'INTERNAL_ERROR',
  invalidResponse: 'INVALID_RESPONSE',
  misconfiguration: 'MISCONFIGURATION',
  providerRateLimit: 'PROVIDER_RATE_LIMIT',
  providerUnavailable: 'PROVIDER_UNAVAILABLE',
  quotaExceeded: 'ANALYSIS_QUOTA_EXCEEDED',
  validation: 'VALIDATION_ERROR',
} as const

export type AppErrorCode = (typeof appErrorCodes)[keyof typeof appErrorCodes]

export interface AppErrorOptions {
  cause?: unknown
  code: AppErrorCode
  logMessage?: string
  message: string
  statusCode: number
}

export class AppError extends Error {
  override readonly cause?: unknown

  readonly code: AppErrorCode

  readonly logMessage: string

  readonly statusCode: number

  constructor(options: AppErrorOptions) {
    super(options.message)
    this.name = new.target.name
    this.code = options.code
    this.statusCode = options.statusCode
    this.logMessage = options.logMessage ?? options.message
    this.cause = options.cause
  }
}

export const isAppError = (value: unknown): value is AppError => value instanceof AppError
