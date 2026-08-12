import { createInvalidAnalysisResponseError } from '../shared/create-invalid-analysis-response-error'

const hasOwn = (value: Record<string, unknown>, key: string): boolean => Object.hasOwn(value, key)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export const readRecord = (value: unknown, path: string): Record<string, unknown> => {
  if (!isRecord(value)) {
    throw createInvalidAnalysisResponseError(`${path} must be an object`)
  }

  return value
}

export const readRequired = (
  value: Record<string, unknown>,
  key: string,
  path: string
): unknown => {
  if (!hasOwn(value, key)) {
    throw createInvalidAnalysisResponseError(`${path}.${key} is required`)
  }

  return value[key]
}
