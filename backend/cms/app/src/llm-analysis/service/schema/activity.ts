import type { AnalysisJsonSchemaFormat } from '../../provider/interfaces'

const activitySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    activity: {
      type: 'object',
      additionalProperties: false,
      properties: {
        title: { type: ['string', 'null'] },
        description: { type: ['string', 'null'] },
        duration_minutes: { type: ['number', 'null'], minimum: 0 },
        distance_km: { type: ['number', 'null'], minimum: 0 },
        intensity: { type: ['string', 'null'], enum: ['low', 'medium', 'high', null] },
        calories_burned_kcal: { type: ['number', 'null'], minimum: 0 },
        water_loss_ml: { type: ['number', 'null'], minimum: 0 },
      },
      required: [
        'title',
        'description',
        'duration_minutes',
        'distance_km',
        'intensity',
        'calories_burned_kcal',
        'water_loss_ml',
      ],
    },
  },
  required: ['activity'],
} as const

export const activitySchemaFormat: AnalysisJsonSchemaFormat = {
  name: 'activity_analysis_result',
  description: 'Structured result for one normalized activity entry.',
  schema: activitySchema,
}
