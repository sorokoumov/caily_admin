import { normalizeString }              from '../../utils'
import { guardLogMessages }             from './constants'
import { createServiceBusyError }       from './create-service-busy-error'
import { decrementGlobalInFlightCount } from './state'
import { decrementUserInFlightCount }   from './state'
import { incrementGlobalInFlightCount } from './state'
import { incrementRateBucketCount }     from './state'
import { incrementUserInFlightCount }   from './state'
import { readGlobalInFlightCount }      from './state'
import { readGlobalRateBucket }         from './state'
import { readUserInFlightCount }        from './state'
import { startRateBucketWindow }        from './state'
import { readMaxConcurrentGlobal }      from './utils/read-limits'
import { readMaxConcurrentPerUser }     from './utils/read-limits'
import { readRateLimitMaxRequests }     from './utils/read-limits'
import { readRateLimitWindowMs }        from './utils/read-limits'

const assertWithinRateLimit = (): void => {
  const now = Date.now()
  const windowMs = readRateLimitWindowMs()
  const maxRequests = readRateLimitMaxRequests()
  const bucket = readGlobalRateBucket()

  if (!bucket || now - bucket.windowStartedAt >= windowMs) {
    startRateBucketWindow(now)

    return
  }

  if (bucket.count >= maxRequests) {
    throw createServiceBusyError(guardLogMessages.rateLimitExceeded)
  }

  incrementRateBucketCount()
}

const assertWithinGlobalConcurrencyLimit = (): void => {
  if (readGlobalInFlightCount() >= readMaxConcurrentGlobal()) {
    throw createServiceBusyError(guardLogMessages.globalConcurrencyExceeded)
  }
}

const assertWithinUserConcurrencyLimit = (userKey: string | null): void => {
  if (!userKey) {
    return
  }

  if (readUserInFlightCount(userKey) >= readMaxConcurrentPerUser()) {
    throw createServiceBusyError(guardLogMessages.perUserConcurrencyExceeded)
  }
}

const acquireUserSlot = (userKey: string | null): void => {
  if (userKey) {
    incrementUserInFlightCount(userKey)
  }
}

const releaseUserSlot = (userKey: string | null): void => {
  if (userKey) {
    decrementUserInFlightCount(userKey)
  }
}

export const acquireAnalysisSlot = (userId: string | null | undefined = null): (() => void) => {
  const userKey = normalizeString(userId)

  assertWithinGlobalConcurrencyLimit()
  assertWithinUserConcurrencyLimit(userKey)
  assertWithinRateLimit()

  incrementGlobalInFlightCount()
  acquireUserSlot(userKey)

  let released = false

  return () => {
    if (released) {
      return
    }

    released = true
    decrementGlobalInFlightCount()
    releaseUserSlot(userKey)
  }
}
