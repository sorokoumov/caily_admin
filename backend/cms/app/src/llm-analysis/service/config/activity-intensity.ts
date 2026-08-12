const activityAnalysisIntensities = ['high', 'low', 'medium'] as const

export type ActivityAnalysisIntensityValue = (typeof activityAnalysisIntensities)[number]

export const isActivityIntensity = (value: unknown): value is ActivityAnalysisIntensityValue =>
  typeof value === 'string' &&
  activityAnalysisIntensities.includes(value as ActivityAnalysisIntensityValue)
