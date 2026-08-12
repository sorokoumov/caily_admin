import { createInvalidAnalysisResponseError } from '../shared/create-invalid-analysis-response-error'

export const readNullableNumber = (value: unknown, path: string): number | null => {
  if (value === null) {
    return null
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw createInvalidAnalysisResponseError(`${path} must be a finite number or null`)
  }

  if (value < 0) {
    throw createInvalidAnalysisResponseError(`${path} must be greater than or equal to 0 or null`)
  }

  return value
}

export const readNullableString = (value: unknown, path: string): string | null => {
  if (value === null) {
    return null
  }

  if (typeof value !== 'string') {
    throw createInvalidAnalysisResponseError(`${path} must be a string or null`)
  }

  return value
}

export const readNullableStringArray = (value: unknown, path: string): Array<string> | null => {
  if (value === null) {
    return null
  }

  if (!Array.isArray(value)) {
    throw createInvalidAnalysisResponseError(`${path} must be an array of strings or null`)
  }

  const result: Array<string> = []

  for (const [index, item] of value.entries()) {
    if (typeof item !== 'string') {
      throw createInvalidAnalysisResponseError(`${path}[${index}] must be a string`)
    }

    result.push(item)
  }

  return result
}
