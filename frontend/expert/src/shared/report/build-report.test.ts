import { describe }         from 'vitest'
import { expect }           from 'vitest'
import { it }               from 'vitest'

import type { ClientRawData } from '../api/types'

import { buildClientReport } from './build-report'

const rawData: ClientRawData = {
  activityRecords: [
    { calories: 300, date: '2026-01-02T07:00:00.000Z', distance: 5, duration: 30, text: 'Бег' },
  ],
  meals: [
    {
      date: '2026-01-01T09:00:00.000Z',
      macro: { calories: 500, carbohydrates: 40, fats: 20, fiber: 5, proteins: 30, sugar: 10 },
      text: 'Завтрак',
    },
    {
      date: '2026-01-01T13:00:00.000Z',
      macro: { calories: 700, carbohydrates: 60, fats: 25, fiber: 6, proteins: 40, sugar: 12 },
      text: 'Обед',
    },
    {
      date: '2026-01-02T09:00:00.000Z',
      macro: { calories: 600, carbohydrates: 50, fats: 22, fiber: 4, proteins: 35, sugar: 8 },
      text: 'Завтрак',
    },
  ],
  nutritionPlan: { calories: 2000, carbohydrates: 200, fats: 60, fiber: 25, proteins: 120, sugar: 40 },
  profile: { documentId: 'p1', goal: 'lose-weight', name: 'Тест', waterGoalMl: 2000 },
  waterRecords: [
    { date: '2026-01-01T10:00:00.000Z', volume: 800 },
    { date: '2026-01-01T15:00:00.000Z', volume: 700 },
    { date: '2026-01-02T10:00:00.000Z', volume: 500 },
  ],
  weightRecords: [
    { date: '2026-01-01T08:00:00.000Z', unit: 'kg', value: 80 },
    { date: '2026-01-02T08:00:00.000Z', unit: 'kg', value: 79.2 },
  ],
}

describe('buildClientReport', () => {
  const report = buildClientReport({
    from: '2026-01-01T00:00:00.000Z',
    rawData,
    to: '2026-01-02T23:59:59.000Z',
  })

  it('averages calories over logged food days', () => {
    // Day 1: 1200 kcal, Day 2: 600 kcal → total 1800 over 2 logged days = 900
    expect(report.avgKcal).toBe(900)
    expect(report.loggedDaysCount).toBe(2)
    expect(report.kcalPlan).toBe(2000)
  })

  it('computes weight delta from first to last record', () => {
    expect(report.weightStart?.valueKg).toBe(80)
    expect(report.weightDeltaKg).toBe(-0.8)
  })

  it('builds a summary row for calories with completion percent', () => {
    const calories = report.summaryTable.find((row) => row.key === 'calories')

    // total 1800 vs period goal 2000*2=4000 → 45%
    expect(calories?.completionPct).toBe(45)
    expect(calories?.status).toBe('incomplete')
  })

  it('produces one day entry per date in range with meals attached', () => {
    expect(report.days).toHaveLength(2)
    expect(report.days[0].meals).toHaveLength(2)
    expect(report.days[1].activities[0].durationMin).toBe(30)
  })

  it('flags the client as needing attention on low completion', () => {
    expect(report.clientStatus).toBe('attention')
  })
})
