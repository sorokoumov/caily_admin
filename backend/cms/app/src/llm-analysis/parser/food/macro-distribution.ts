import type { FoodMacroDistributionResponseDto } from '../../dto/food/response'

import { createInvalidAnalysisResponseError }    from '../shared/create-invalid-analysis-response-error'
import { readNullableNumber }                    from './nullable'
import { readRecord }                            from './object'
import { readRequired }                          from './object'

const assertPercent = (value: number | null, path: string): number | null => {
  if (value !== null && value > 100) {
    throw createInvalidAnalysisResponseError(`${path} must be less than or equal to 100 or null`)
  }

  return value
}

export const readMacroDistribution = (
  value: unknown,
  path: string
): FoodMacroDistributionResponseDto => {
  const record = readRecord(value, path)

  return {
    protein_percent: assertPercent(
      readNullableNumber(readRequired(record, 'protein_percent', path), `${path}.protein_percent`),
      `${path}.protein_percent`
    ),
    fat_percent: assertPercent(
      readNullableNumber(readRequired(record, 'fat_percent', path), `${path}.fat_percent`),
      `${path}.fat_percent`
    ),
    carbohydrates_percent: assertPercent(
      readNullableNumber(
        readRequired(record, 'carbohydrates_percent', path),
        `${path}.carbohydrates_percent`
      ),
      `${path}.carbohydrates_percent`
    ),
  }
}
