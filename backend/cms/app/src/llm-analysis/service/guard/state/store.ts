interface RateBucket {
  count: number
  windowStartedAt: number
}

let globalRateBucket: RateBucket | null = null
let globalInFlightCount = 0
const userInFlightCounts = new Map<string, number>()

export const readGlobalRateBucket = (): RateBucket | null => globalRateBucket

export const startRateBucketWindow = (windowStartedAt: number): void => {
  globalRateBucket = {
    count: 1,
    windowStartedAt,
  }
}

export const incrementRateBucketCount = (): void => {
  if (globalRateBucket) {
    globalRateBucket.count += 1
  }
}

export const readGlobalInFlightCount = (): number => globalInFlightCount

export const incrementGlobalInFlightCount = (): void => {
  globalInFlightCount += 1
}

export const decrementGlobalInFlightCount = (): void => {
  if (globalInFlightCount > 0) {
    globalInFlightCount -= 1
  }
}

export const readUserInFlightCount = (userKey: string): number =>
  userInFlightCounts.get(userKey) ?? 0

export const incrementUserInFlightCount = (userKey: string): void => {
  userInFlightCounts.set(userKey, readUserInFlightCount(userKey) + 1)
}

export const decrementUserInFlightCount = (userKey: string): void => {
  const inFlightCount = userInFlightCounts.get(userKey)
  if (typeof inFlightCount !== 'number') {
    return
  }

  if (inFlightCount <= 1) {
    userInFlightCounts.delete(userKey)

    return
  }

  userInFlightCounts.set(userKey, inFlightCount - 1)
}
