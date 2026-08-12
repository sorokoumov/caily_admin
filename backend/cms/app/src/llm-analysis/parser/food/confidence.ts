import type { FoodConfidenceResponseDto }     from '../../dto/food/response'

import { foodConfidenceFieldNames }           from '../../dto/food/response'
import { createInvalidAnalysisResponseError } from '../shared/create-invalid-analysis-response-error'
import { readNullableNumber }                 from './nullable'
import { readRecord }                         from './object'
import { readRequired }                       from './object'

const assertPercent = (value: number | null, path: string): number | null => {
  if (value !== null && value > 100) {
    throw createInvalidAnalysisResponseError(`${path} must be less than or equal to 100 or null`)
  }

  return value
}

export const readConfidence = (value: unknown, path: string): FoodConfidenceResponseDto => {
  const record = readRecord(value, path)
  const confidence = {} as FoodConfidenceResponseDto

  for (const fieldName of foodConfidenceFieldNames) {
    confidence[fieldName] = assertPercent(
      readNullableNumber(readRequired(record, fieldName, path), `${path}.${fieldName}`),
      `${path}.${fieldName}`
    )
  }

  return confidence
}
