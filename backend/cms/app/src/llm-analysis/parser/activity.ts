import type { ActivityAnalysisActivityDto }   from '../dto/activity/response'
import type { ActivityAnalysisIntensity }     from '../dto/activity/response'
import type { ActivityResponseDto }           from '../dto/activity/response'

import { activityAnalysisCaloriesRoundStep }  from '../service/config/activity'
import { activityAnalysisDurationRoundStep }  from '../service/config/activity'
import { activityAnalysisWaterLossRoundStep } from '../service/config/activity'
import { isActivityIntensity }                from '../service/config/activity-intensity'
import { createInvalidAnalysisResponseError } from './shared/create-invalid-analysis-response-error'
import { readJsonObject }                     from './shared/read-json-object'

const readNullableString = (value: unknown, path: string): string | null => {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value !== 'string') {
    throw createInvalidAnalysisResponseError(`${path} must be a string or null`)
  }

  return value
}

const readNullableNumber = (value: unknown, path: string): number | null => {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw createInvalidAnalysisResponseError(`${path} must be a finite number or null`)
  }

  if (value < 0) {
    throw createInvalidAnalysisResponseError(`${path} must be greater than or equal to 0`)
  }

  return value
}

const roundToStep = (value: number, step: number): number =>
  Math.max(0, Math.round(value / step) * step)

const readRoundedNullableNumber = (value: unknown, path: string, step: number): number | null => {
  const parsed = readNullableNumber(value, path)

  return parsed === null ? null : roundToStep(parsed, step)
}

const readIntensity = (value: unknown, path: string): ActivityAnalysisIntensity => {
  if (value === null || value === undefined) {
    return null
  }

  if (!isActivityIntensity(value)) {
    throw createInvalidAnalysisResponseError(`${path} must be low, medium, high, or null`)
  }

  return value
}

const readActivity = (value: unknown): ActivityAnalysisActivityDto => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw createInvalidAnalysisResponseError('result.activity must be an object')
  }

  const activity = value as Record<string, unknown>

  return {
    title: readNullableString(activity.title, 'result.activity.title'),
    description: readNullableString(activity.description, 'result.activity.description'),
    duration_minutes: readRoundedNullableNumber(
      activity.duration_minutes,
      'result.activity.duration_minutes',
      activityAnalysisDurationRoundStep
    ),
    distance_km: readNullableNumber(activity.distance_km, 'result.activity.distance_km'),
    intensity: readIntensity(activity.intensity, 'result.activity.intensity'),
    calories_burned_kcal: readRoundedNullableNumber(
      activity.calories_burned_kcal,
      'result.activity.calories_burned_kcal',
      activityAnalysisCaloriesRoundStep
    ),
    water_loss_ml: readRoundedNullableNumber(
      activity.water_loss_ml,
      'result.activity.water_loss_ml',
      activityAnalysisWaterLossRoundStep
    ),
  }
}

export const parseActivityAnalysisResult = (raw: string): ActivityResponseDto => {
  const parsedResponse = readJsonObject(raw)

  return {
    activity: readActivity(parsedResponse.activity),
  }
}
