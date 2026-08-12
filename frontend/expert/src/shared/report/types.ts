export type MetricStatus = 'done' | 'incomplete' | 'exceeded' | 'no-data'
export type ClientStatus = 'good' | 'attention' | 'no-data'

export interface ReportMacro {
  avgGrams: number
  color: string
  goalGrams: number | null
  key: string
  label: string
}

export interface ReportMetricRow {
  avg: number
  completionPct: number | null
  delta: number | null
  goal: number | null
  key: string
  label: string
  status: MetricStatus
  unit: string
}

export interface MacroShare {
  color: string
  label: string
  percent: number
}

export interface Micronutrient {
  label: string
  value: string
}

export interface ReportMeal {
  kcal: number
  macroShares: MacroShare[]
  micronutrients: Micronutrient[]
  name: string
  time: string
}

export interface ReportActivity {
  distanceKm: number | null
  durationLabel: string
  durationMin: number | null
  kcal: number | null
  name: string
  time: string
  waterMl: number | null
}

export interface WaterEntry {
  ml: number
  time: string
}

export interface WeightEntry {
  time: string
  valueKg: number
}

export interface ReportDay {
  activities: ReportActivity[]
  dateKey: string
  foodKcal: number
  foodMacroShares: MacroShare[]
  foodPlan: number | null
  foodStatus: MetricStatus
  hasData: boolean
  label: string
  meals: ReportMeal[]
  metricRows: ReportMetricRow[]
  status: MetricStatus
  waterEntries: WaterEntry[]
  waterGoalMl: number | null
  waterMl: number
  waterStatus: MetricStatus
  weightLogs: WeightEntry[]
}

export interface WeightPoint {
  dateKey: string
  label: string
  valueKg: number
}

export interface ReportStatCard {
  icon: 'weight' | 'food' | 'water'
  label: string
  value: string
}

export interface ClientReport {
  avgKcal: number
  clientStatus: ClientStatus
  days: ReportDay[]
  durationLabel: string
  foodUnfilledDays: number
  highlights: string[]
  kcalPlan: number | null
  loggedDaysCount: number
  macros: ReportMacro[]
  periodLabel: string
  statCards: ReportStatCard[]
  summaryTable: ReportMetricRow[]
  waterUnfilledDays: number
  weightDeltaKg: number | null
  weightPoints: WeightPoint[]
  weightStart: WeightPoint | null
}
