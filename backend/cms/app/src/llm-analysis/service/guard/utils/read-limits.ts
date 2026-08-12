import { parsePositiveInteger }                from '../../../utils'
import { analysisDefaultMaxConcurrentGlobal }  from '../../config'
import { analysisDefaultMaxConcurrentPerUser } from '../../config'
import { analysisDefaultRateLimitMaxRequests } from '../../config'
import { analysisDefaultRateLimitWindowMs }    from '../../config'
import { analysisMaxConcurrentGlobalEnv }      from '../../config'
import { analysisMaxConcurrentPerUserEnv }     from '../../config'
import { analysisRateLimitMaxRequestsEnv }     from '../../config'
import { analysisRateLimitWindowMsEnv }        from '../../config'

export const readRateLimitWindowMs = (): number =>
  parsePositiveInteger(process.env[analysisRateLimitWindowMsEnv], analysisDefaultRateLimitWindowMs)

export const readRateLimitMaxRequests = (): number =>
  parsePositiveInteger(
    process.env[analysisRateLimitMaxRequestsEnv],
    analysisDefaultRateLimitMaxRequests
  )

export const readMaxConcurrentPerUser = (): number =>
  parsePositiveInteger(
    process.env[analysisMaxConcurrentPerUserEnv],
    analysisDefaultMaxConcurrentPerUser
  )

export const readMaxConcurrentGlobal = (): number =>
  parsePositiveInteger(
    process.env[analysisMaxConcurrentGlobalEnv],
    analysisDefaultMaxConcurrentGlobal
  )
