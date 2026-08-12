import { describe }               from 'vitest'
import { expect }                 from 'vitest'
import { it }                     from 'vitest'

import { foodNutritionFieldNames } from '../dto/food/response'
import { food }                   from './food'

const emptyNutrition = Object.fromEntries(
  foodNutritionFieldNames.map((fieldName) => [fieldName, null])
)

describe('food analysis parser', () => {
  it('exposes total macros as a deprecated nutrition alias', () => {
    const parsed = food(
      JSON.stringify({
        meals: [],
        total: {
          total_kcal: null,
          portion_weight_grams: null,
          portion_weight_oz: null,
          satiety_hours: null,
          health_score: null,
          nutrition: {
            ...emptyNutrition,
            protein_g: 12,
          },
          macro_distribution_percent_weight: {
            carbohydrates_percent: null,
            fat_percent: null,
            protein_percent: null,
          },
          macro_distribution_percent_kcal: {
            carbohydrates_percent: null,
            fat_percent: null,
            protein_percent: null,
          },
        },
      })
    )

    expect(parsed.total.macros).toBe(parsed.total.nutrition)
    expect(parsed.total.macros.protein_g).toBe(12)
  })
})
