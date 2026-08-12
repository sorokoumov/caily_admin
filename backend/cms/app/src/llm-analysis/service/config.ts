export const defaultModel = 'gpt-4.1-mini'

export const promptDirectoryEnv = 'AI_ANALYSIS_PROMPTS_DIR'

export const promptNotFoundMessage =
  'AI analysis service is temporarily unavailable. Please try again later.'

export const analysisRateLimitWindowMsEnv = 'OPENAI_ANALYSIS_RATE_LIMIT_WINDOW_MS'
export const analysisRateLimitMaxRequestsEnv = 'OPENAI_ANALYSIS_RATE_LIMIT_MAX_REQUESTS'
export const analysisMaxConcurrentPerUserEnv = 'OPENAI_ANALYSIS_MAX_CONCURRENT_PER_USER'
export const analysisMaxConcurrentGlobalEnv = 'OPENAI_ANALYSIS_MAX_CONCURRENT_GLOBAL'
export const analysisTextRequestLimitEnv = 'OPENAI_ANALYSIS_TEXT_REQUEST_LIMIT'
export const analysisPhotoLimitEnv = 'OPENAI_ANALYSIS_PHOTO_LIMIT'
export const analysisQuotaWindowMsEnv = 'OPENAI_ANALYSIS_QUOTA_WINDOW_MS'

export const analysisDefaultRateLimitWindowMs = 60_000
export const analysisDefaultRateLimitMaxRequests = 10
export const analysisDefaultMaxConcurrentPerUser = 2
export const analysisDefaultMaxConcurrentGlobal = 30
export const analysisDefaultTextRequestLimit = 50
export const analysisDefaultPhotoLimit = 20
export const analysisDefaultQuotaWindowMs = 24 * 60 * 60 * 1000

export const promptSearchSubdirectories = [
  ['src', 'llm-analysis', 'prompt'],
  ['llm-analysis', 'prompt'],
  ['backend', 'cms', 'app', 'src', 'llm-analysis', 'prompt'],
  ['prompts'],
] as const
