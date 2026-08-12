import { foodCookingMethods }                 from '../../dto/food/response'
import { foodHealthScoreMax }                 from '../../dto/food/response'
import { foodHealthScoreMin }                 from '../../dto/food/response'
import { createInvalidAnalysisResponseError } from '../shared/create-invalid-analysis-response-error'
import { readNullableNumber }                 from './nullable'

export const readCookingMethod = (value: unknown, path: string): string | null => {
  if (value === null) {
    return null
  }

  if (
    typeof value !== 'string' ||
    !foodCookingMethods.includes(value as (typeof foodCookingMethods)[number])
  ) {
    throw createInvalidAnalysisResponseError(
      `${path} must be one of [${foodCookingMethods.join(', ')}] or null`
    )
  }

  return value
}

export const readHealthScore = (value: unknown, path: string): number | null => {
  const healthScore = readNullableNumber(value, path)

  if (
    healthScore !== null &&
    (healthScore < foodHealthScoreMin || healthScore > foodHealthScoreMax)
  ) {
    throw createInvalidAnalysisResponseError(
      `${path} must be between ${foodHealthScoreMin} and ${foodHealthScoreMax} or null`
    )
  }

  return healthScore
}
