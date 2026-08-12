import type { AnalysisJsonSchemaFormat } from '../../provider/interfaces'

import { foodConfidenceFieldNames }      from '../../dto/food/response'
import { foodCookingMethods }            from '../../dto/food/response'
import { foodHealthScoreMax }            from '../../dto/food/response'
import { foodHealthScoreMin }            from '../../dto/food/response'
import { foodNutritionFieldNames }       from '../../dto/food/response'

const nullableNumberSchema = { type: ['number', 'null'], minimum: 0 }
const nullablePercentSchema = { type: ['number', 'null'], minimum: 0, maximum: 100 }
const nullableStringSchema = { type: ['string', 'null'] }

const foodNutritionProperties = Object.fromEntries(
  foodNutritionFieldNames.map((fieldName) => [fieldName, nullableNumberSchema])
)

const foodConfidenceProperties = Object.fromEntries(
  foodConfidenceFieldNames.map((fieldName) => [fieldName, nullablePercentSchema])
)

const foodNutritionSchema = {
  type: 'object',
  additionalProperties: false,
  properties: foodNutritionProperties,
  required: [...foodNutritionFieldNames],
}

const foodConfidenceSchema = {
  type: 'object',
  additionalProperties: false,
  properties: foodConfidenceProperties,
  required: [...foodConfidenceFieldNames],
}

const foodMacroDistributionSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    protein_percent: nullablePercentSchema,
    fat_percent: nullablePercentSchema,
    carbohydrates_percent: nullablePercentSchema,
  },
  required: ['protein_percent', 'fat_percent', 'carbohydrates_percent'],
}

const foodSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    meals: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          title: nullableStringSchema,
          total_kcal: nullableNumberSchema,
          portion_weight_grams: nullableNumberSchema,
          portion_weight_oz: nullableNumberSchema,
          cooking_method: {
            type: ['string', 'null'],
            enum: [...foodCookingMethods, null],
          },
          nutrition: foodNutritionSchema,
          health_score: {
            type: ['number', 'null'],
            minimum: foodHealthScoreMin,
            maximum: foodHealthScoreMax,
          },
          satiety_hours: nullableNumberSchema,
          ingredients_detected: { type: ['array', 'null'], items: { type: 'string' } },
          confidence: foodConfidenceSchema,
          time_of_day: nullableStringSchema,
          date: nullableStringSchema,
          time: nullableStringSchema,
          location: nullableStringSchema,
        },
        required: [
          'title',
          'total_kcal',
          'portion_weight_grams',
          'portion_weight_oz',
          'cooking_method',
          'nutrition',
          'health_score',
          'satiety_hours',
          'ingredients_detected',
          'confidence',
          'time_of_day',
          'date',
          'time',
          'location',
        ],
      },
    },
    total: {
      type: 'object',
      additionalProperties: false,
      properties: {
        total_kcal: nullableNumberSchema,
        portion_weight_grams: nullableNumberSchema,
        portion_weight_oz: nullableNumberSchema,
        satiety_hours: nullableNumberSchema,
        health_score: {
          type: ['number', 'null'],
          minimum: foodHealthScoreMin,
          maximum: foodHealthScoreMax,
        },
        nutrition: foodNutritionSchema,
        macro_distribution_percent_weight: foodMacroDistributionSchema,
        macro_distribution_percent_kcal: foodMacroDistributionSchema,
      },
      required: [
        'total_kcal',
        'portion_weight_grams',
        'portion_weight_oz',
        'satiety_hours',
        'health_score',
        'nutrition',
        'macro_distribution_percent_weight',
        'macro_distribution_percent_kcal',
      ],
    },
  },
  required: ['meals', 'total'],
} as const

export const foodSchemaFormat: AnalysisJsonSchemaFormat = {
  name: 'food_analysis_result',
  description: 'Structured result for food entries and aggregated totals.',
  schema: foodSchema,
}
