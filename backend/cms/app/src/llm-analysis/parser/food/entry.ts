import type { FoodEntryResponseDto } from '../../dto/food/response'

import { readConfidence }            from './confidence'
import { readCookingMethod }         from './constraints'
import { readHealthScore }           from './constraints'
import { readNullableNumber }        from './nullable'
import { readNullableString }        from './nullable'
import { readNullableStringArray }   from './nullable'
import { readNutrition }             from './nutrition'
import { readRecord }                from './object'
import { readRequired }              from './object'

export const readFoodEntry = (value: unknown, index: number): FoodEntryResponseDto => {
  const path = `result.meals[${index}]`
  const record = readRecord(value, path)

  return {
    title: readNullableString(readRequired(record, 'title', path), `${path}.title`),
    total_kcal: readNullableNumber(readRequired(record, 'total_kcal', path), `${path}.total_kcal`),
    portion_weight_grams: readNullableNumber(
      readRequired(record, 'portion_weight_grams', path),
      `${path}.portion_weight_grams`
    ),
    portion_weight_oz: readNullableNumber(
      readRequired(record, 'portion_weight_oz', path),
      `${path}.portion_weight_oz`
    ),
    cooking_method: readCookingMethod(
      readRequired(record, 'cooking_method', path),
      `${path}.cooking_method`
    ),
    nutrition: readNutrition(readRequired(record, 'nutrition', path), `${path}.nutrition`),
    health_score: readHealthScore(
      readRequired(record, 'health_score', path),
      `${path}.health_score`
    ),
    satiety_hours: readNullableNumber(
      readRequired(record, 'satiety_hours', path),
      `${path}.satiety_hours`
    ),
    ingredients_detected: readNullableStringArray(
      readRequired(record, 'ingredients_detected', path),
      `${path}.ingredients_detected`
    ),
    confidence: readConfidence(readRequired(record, 'confidence', path), `${path}.confidence`),
    time_of_day: readNullableString(
      readRequired(record, 'time_of_day', path),
      `${path}.time_of_day`
    ),
    date: readNullableString(readRequired(record, 'date', path), `${path}.date`),
    time: readNullableString(readRequired(record, 'time', path), `${path}.time`),
    location: readNullableString(readRequired(record, 'location', path), `${path}.location`),
  }
}
