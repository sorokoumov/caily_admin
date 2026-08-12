import type { FoodNutritionResponseDto } from '../../dto/food/response'

import { foodNutritionFieldNames }       from '../../dto/food/response'
import { readNullableNumber }            from './nullable'
import { readRecord }                    from './object'
import { readRequired }                  from './object'

export const readNutrition = (value: unknown, path: string): FoodNutritionResponseDto => {
  const record = readRecord(value, path)
  const nutrition = {} as FoodNutritionResponseDto

  for (const fieldName of foodNutritionFieldNames) {
    nutrition[fieldName] = readNullableNumber(
      readRequired(record, fieldName, path),
      `${path}.${fieldName}`
    )
  }

  return nutrition
}
