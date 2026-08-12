import type { AnalysisQuotaInput } from '../types'
import type { AnalysisQuotaUsage } from '../types'

import { normalizeString }         from '../../../utils'

export const countAnalysisQuotaUsage = (input: AnalysisQuotaInput): AnalysisQuotaUsage => ({
  photos: input.images?.length ?? 0,
  textRequests: normalizeString(input.text) ? 1 : 0,
})
