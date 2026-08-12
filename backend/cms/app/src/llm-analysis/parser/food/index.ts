import type { FoodResponseDto }               from '../../dto/food/response'

import { createInvalidAnalysisResponseError } from '../shared/create-invalid-analysis-response-error'
import { readJsonObject }                     from '../shared/read-json-object'
import { readFoodEntry }                      from './entry'
import { readRequired }                       from './object'
import { readFoodTotal }                      from './total'

export const food = (raw: string): FoodResponseDto => {
  const parsedResponse = readJsonObject(raw)
  const meals = readRequired(parsedResponse, 'meals', 'result')

  if (!Array.isArray(meals)) {
    throw createInvalidAnalysisResponseError('result.meals must be an array')
  }

  return {
    meals: meals.map((meal, index) => readFoodEntry(meal, index)),
    total: readFoodTotal(readRequired(parsedResponse, 'total', 'result')),
  }
}
