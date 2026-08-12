import type { ClientRawData } from '@/shared/api/types'

import { buildClientReport }  from '@/shared/report/build-report'

import { ReportView }         from './report-view'
import './client-report-screen.css'

// Dev-only visual harness (route /preview) so the report UI can be reviewed
// without standing up the CMS + Kratos stack. Fixture mirrors a realistic
// week of a client's logs, including per-meal micronutrients.
const at = (offset: number, hour: number, minute = 0): string =>
  new Date(Date.UTC(2026, 0, 1 + offset, hour, minute, 0)).toISOString()

const richMacro = (calories: number) => ({
  calcium_mg: 80,
  calories,
  carbohydrates: 60,
  carbohydrates_g: 60,
  fat_g: 40,
  fats: 40,
  fiber: 10,
  fiber_g: 10,
  iron_mg: 3,
  magnesium_mg: 110,
  omega_3_g: 2,
  phosphorus_mg: 450,
  potassium_mg: 900,
  protein_g: 50,
  proteins: 50,
  sugar: 5,
  sugar_g: 5,
  water_ml: 120,
})

const mealsForDay = (offset: number) => [
  { date: at(offset, 8, 32), macro: richMacro(800), text: 'Лосось на гриле с киноа и авокадо' },
  { date: at(offset, 11), macro: richMacro(550), text: 'Куриные котлеты с рисом и огурцами' },
  { date: at(offset, 15), macro: richMacro(400), text: 'Творог с ягодами' },
]

const fixture: ClientRawData = {
  activityRecords: [
    { calories: 132, date: at(0, 10), distance: 12, duration: 82, text: 'Вечерняя прогулка', water_loss_ml: 154 },
    { calories: 210, date: at(2, 18), distance: 0, duration: 45, text: 'Силовая тренировка', water_loss_ml: 300 },
  ],
  meals: [0, 1, 2, 3, 4, 5].flatMap(mealsForDay),
  nutritionPlan: {
    calories: 2000,
    carbohydrates: 200,
    fats: 60,
    fiber: 25,
    proteins: 120,
    sugar: 40,
  },
  profile: {
    documentId: 'preview',
    goal: 'lose-weight',
    name: 'Анна Ковалёва',
    startWeightKg: 72,
    waterGoalMl: 2000,
  },
  waterRecords: [0, 1, 2, 3, 4, 5].flatMap((offset) => [
    { date: at(offset, 9), volume: 500 },
    { date: at(offset, 13), volume: 400 },
    { date: at(offset, 18), volume: 700 },
  ]),
  weightRecords: [
    { date: at(0, 8), unit: 'kg', value: 72 },
    { date: at(2, 8), unit: 'kg', value: 71.4 },
    { date: at(4, 8), unit: 'kg', value: 70.9 },
    { date: at(5, 8), unit: 'kg', value: 70.6 },
  ],
}

export const ReportPreview = () => {
  const report = buildClientReport({ from: at(0, 0), rawData: fixture, to: at(6, 0) })

  return (
    <div className="report" style={{ margin: '0 auto', maxWidth: 1120, padding: '28px 24px' }}>
      <ReportView profile={fixture.profile} report={report} />
    </div>
  )
}
