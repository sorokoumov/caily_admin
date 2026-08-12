export type ActivityAnalysisIntensity = 'high' | 'low' | 'medium' | null

export interface ActivityAnalysisActivityDto {
  title: string | null
  description: string | null
  duration_minutes: number | null
  distance_km: number | null
  intensity: ActivityAnalysisIntensity
  calories_burned_kcal: number | null
  water_loss_ml: number | null
}

export interface ActivityResponseDto {
  activity: ActivityAnalysisActivityDto
}
