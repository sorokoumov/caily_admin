import { afterEach }                       from 'vitest'
import { describe }                        from 'vitest'
import { expect }                          from 'vitest'
import { it }                              from 'vitest'

import { analysisDefaultTextRequestLimit } from '../../config'
import { analysisTextRequestLimitEnv }     from '../../config'

import { readAnalysisTextRequestLimit }    from './read-limits'

const originalTextRequestLimit = process.env[analysisTextRequestLimitEnv]

describe('readAnalysisTextRequestLimit', () => {
  afterEach(() => {
    if (originalTextRequestLimit === undefined) {
      Reflect.deleteProperty(process.env, analysisTextRequestLimitEnv)
      return
    }

    process.env[analysisTextRequestLimitEnv] = originalTextRequestLimit
  })

  it('returns default text request limit without env override', () => {
    Reflect.deleteProperty(process.env, analysisTextRequestLimitEnv)

    expect(analysisDefaultTextRequestLimit).toBe(50)
    expect(readAnalysisTextRequestLimit()).toBe(analysisDefaultTextRequestLimit)
  })

  it('returns env text request limit when override is valid', () => {
    process.env[analysisTextRequestLimitEnv] = '25'

    expect(readAnalysisTextRequestLimit()).toBe(25)
  })
})
