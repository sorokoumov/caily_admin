import { createInvalidAnalysisResponseError } from './create-invalid-analysis-response-error'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export const readJsonObject = (raw: string): Record<string, unknown> => {
  let value: unknown

  try {
    value = JSON.parse(raw)
  } catch {
    throw createInvalidAnalysisResponseError('result is not valid JSON')
  }

  if (!isRecord(value)) {
    throw createInvalidAnalysisResponseError('result must be an object')
  }

  return value
}
