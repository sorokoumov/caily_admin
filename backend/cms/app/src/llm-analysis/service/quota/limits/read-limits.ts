import { parsePositiveInteger }            from '../../../utils'
import { analysisDefaultPhotoLimit }       from '../../config'
import { analysisDefaultQuotaWindowMs }    from '../../config'
import { analysisDefaultTextRequestLimit } from '../../config'
import { analysisPhotoLimitEnv }           from '../../config'
import { analysisQuotaWindowMsEnv }        from '../../config'
import { analysisTextRequestLimitEnv }     from '../../config'

export const readAnalysisTextRequestLimit = (): number =>
  parsePositiveInteger(process.env[analysisTextRequestLimitEnv], analysisDefaultTextRequestLimit)

export const readAnalysisPhotoLimit = (): number =>
  parsePositiveInteger(process.env[analysisPhotoLimitEnv], analysisDefaultPhotoLimit)

export const readAnalysisQuotaWindowMs = (): number =>
  parsePositiveInteger(process.env[analysisQuotaWindowMsEnv], analysisDefaultQuotaWindowMs)
