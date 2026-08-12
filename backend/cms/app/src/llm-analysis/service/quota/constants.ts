export const profileCollectionName = 'profiles'

export const profileAnalysisQuotaColumns = {
  photosUsed: 'ai_analysis_photos_used',
  quotaResetAt: 'ai_analysis_quota_reset_at',
  textRequestsUsed: 'ai_analysis_text_requests_used',
} as const

export const analysisQuotaLogMessages = {
  profileNotFound: 'AI analysis profile was not found',
  reservationConflict: 'AI analysis quota reservation conflict',
} as const
