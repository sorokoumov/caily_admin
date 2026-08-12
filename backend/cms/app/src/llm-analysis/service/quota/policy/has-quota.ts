import type { AnalysisQuotaUsage } from '../types'

export const hasQuota = (input: {
  limits: AnalysisQuotaUsage
  usage: AnalysisQuotaUsage
  used: AnalysisQuotaUsage
}): boolean =>
  input.used.textRequests + input.usage.textRequests <= input.limits.textRequests &&
  input.used.photos + input.usage.photos <= input.limits.photos
