import { describe }                    from 'vitest'
import { expect }                      from 'vitest'
import { it }                          from 'vitest'

import { parseActivityAnalysisResult } from './activity'

describe('parseActivityAnalysisResult', () => {
  it('parses nested activity analysis result', () => {
    expect(
      parseActivityAnalysisResult(
        JSON.stringify({
          activity: {
            calories_burned_kcal: 812,
            description: 'Morning run',
            distance_km: 7.6,
            duration_minutes: 104.6,
            intensity: 'medium',
            title: 'Run',
            water_loss_ml: 321,
          },
        })
      )
    ).toEqual({
      activity: {
        calories_burned_kcal: 810,
        description: 'Morning run',
        distance_km: 7.6,
        duration_minutes: 105,
        intensity: 'medium',
        title: 'Run',
        water_loss_ml: 300,
      },
    })
  })

  it('accepts nullable activity fields', () => {
    expect(
      parseActivityAnalysisResult(
        JSON.stringify({
          activity: {
            calories_burned_kcal: null,
            description: null,
            distance_km: null,
            duration_minutes: null,
            intensity: null,
            title: null,
            water_loss_ml: null,
          },
        })
      )
    ).toEqual({
      activity: {
        calories_burned_kcal: null,
        description: null,
        distance_km: null,
        duration_minutes: null,
        intensity: null,
        title: null,
        water_loss_ml: null,
      },
    })
  })
})
