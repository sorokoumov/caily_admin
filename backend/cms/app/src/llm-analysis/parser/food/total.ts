import type { FoodTotalResponseDto } from '../../dto/food/response'

import { readHealthScore }           from './constraints'
import { readMacroDistribution }     from './macro-distribution'
import { readNullableNumber }        from './nullable'
import { readNutrition }             from './nutrition'
import { readRecord }                from './object'
import { readRequired }              from './object'

export const readFoodTotal = (value: unknown): FoodTotalResponseDto => {
  const path = 'result.total'
  const record = readRecord(value, path)

  const nutrition = readNutrition(readRequired(record, 'nutrition', path), `${path}.nutrition`)

  return {
    total_kcal: readNullableNumber(readRequired(record, 'total_kcal', path), `${path}.total_kcal`),
    portion_weight_grams: readNullableNumber(
      readRequired(record, 'portion_weight_grams', path),
      `${path}.portion_weight_grams`
    ),
    portion_weight_oz: readNullableNumber(
      readRequired(record, 'portion_weight_oz', path),
      `${path}.portion_weight_oz`
    ),
    satiety_hours: readNullableNumber(
      readRequired(record, 'satiety_hours', path),
      `${path}.satiety_hours`
    ),
    health_score: readHealthScore(
      readRequired(record, 'health_score', path),
      `${path}.health_score`
    ),
    macros: nutrition,
    nutrition,
    macro_distribution_percent_weight: readMacroDistribution(
      readRequired(record, 'macro_distribution_percent_weight', path),
      `${path}.macro_distribution_percent_weight`
    ),
    macro_distribution_percent_kcal: readMacroDistribution(
      readRequired(record, 'macro_distribution_percent_kcal', path),
      `${path}.macro_distribution_percent_kcal`
    ),
  }
}
