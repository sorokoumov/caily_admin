import dayjs                          from 'dayjs'
import 'dayjs/locale/ru'
import utc                            from 'dayjs/plugin/utc'

import type { ClientRawData }         from '../api/types'
import type { MacroValues }           from '../api/types'
import type { RawActivityRecord }     from '../api/types'
import type { RawMeal }               from '../api/types'
import type { RawWeightRecord }       from '../api/types'
import type { ClientReport }          from './types'
import type { ClientStatus }          from './types'
import type { MacroShare }            from './types'
import type { MetricStatus }          from './types'
import type { Micronutrient }         from './types'
import type { ReportActivity }        from './types'
import type { ReportDay }             from './types'
import type { ReportMacro }           from './types'
import type { ReportMeal }            from './types'
import type { ReportMetricRow }       from './types'
import type { ReportStatCard }        from './types'
import type { WeightPoint }           from './types'

import { clientAttentionMinCompletionPct } from './constants'
import { clientAttentionMinLoggedRatio }   from './constants'
import { defaultWaterGoalMl }              from './constants'
import { doneCompletionMaxPct }            from './constants'
import { doneCompletionMinPct }            from './constants'
import { lbToKg }                          from './constants'
import { macroDefinitions }                from './constants'
import { macroShareDefinitions }           from './constants'
import { micronutrientDefinitions }        from './constants'

dayjs.extend(utc)
dayjs.locale('ru')

// Day bucketing is done in UTC so the report is deterministic regardless of
// the browser or server timezone (open product question; keeps expert and
// client numbers reproducible).
const dateKeyOf = (value?: string | null): string | null => {
  if (!value) return null

  const parsed = dayjs.utc(value)

  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : null
}

const timeOf = (value?: string | null): string => {
  const parsed = dayjs.utc(value ?? undefined)

  return parsed.isValid() ? parsed.format('HH:mm') : ''
}

const buildDateKeys = (from: string, to: string): string[] => {
  const start = dayjs.utc(from).startOf('day')
  const end = dayjs.utc(to).startOf('day')
  const keys: string[] = []
  let cursor = start

  while (!cursor.isAfter(end)) {
    keys.push(cursor.format('YYYY-MM-DD'))
    cursor = cursor.add(1, 'day')
  }

  return keys
}

const groupByDateKey = <TValue extends { date?: string | null; createdAt?: string | null }>(
  values: TValue[]
): Map<string, TValue[]> => {
  const map = new Map<string, TValue[]>()

  for (const value of values) {
    const key = dateKeyOf(value.date ?? value.createdAt)

    if (!key) continue

    const bucket = map.get(key) ?? []

    bucket.push(value)
    map.set(key, bucket)
  }

  return map
}

const round = (value: number): number => Math.round(value * 10) / 10

const macroGram = (macro: MacroValues | null | undefined, gramsKey: string, intKey: string): number => {
  if (!macro) return 0

  const grams = macro[gramsKey as keyof MacroValues]

  if (typeof grams === 'number' && grams > 0) return grams

  const integer = macro[intKey as keyof MacroValues]

  return typeof integer === 'number' ? integer : 0
}

const buildMacroShares = (macro: MacroValues | null | undefined): MacroShare[] => {
  const grams = macroShareDefinitions.map((definition) => ({
    color: definition.color,
    grams: macroGram(macro, definition.gramsKey, definition.intKey),
    label: definition.label,
  }))
  const total = grams.reduce((sum, item) => sum + item.grams, 0) || 1

  return grams.map((item) => ({
    color: item.color,
    label: item.label,
    percent: Math.round((item.grams / total) * 100),
  }))
}

const buildMicronutrients = (macro: MacroValues | null | undefined): Micronutrient[] =>
  micronutrientDefinitions
    .map((definition): Micronutrient | null => {
      const raw = macro?.[definition.key as keyof MacroValues]
      const value = typeof raw === 'number' ? raw : null

      if (value === null || value === 0) return null

      return { label: definition.label, value: `${round(value)} ${definition.unit}` }
    })
    .filter((item): item is Micronutrient => item !== null)

const durationLabel = (minutes: number | null): string => {
  if (typeof minutes !== 'number' || minutes <= 0) return ''

  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  if (hours > 0) return `${hours} ч ${mins} мин`

  return `${mins} мин`
}

const weightToKg = (record: RawWeightRecord): number | null => {
  if (typeof record.value !== 'number') return null

  return record.unit === 'lb' ? record.value * lbToKg : record.value
}

const resolveMetricStatus = (total: number, periodGoal: number | null): MetricStatus => {
  if (total <= 0) return 'no-data'
  if (periodGoal === null || periodGoal <= 0) return 'done'

  const pct = (total / periodGoal) * 100

  if (pct > doneCompletionMaxPct) return 'exceeded'

  return pct >= doneCompletionMinPct ? 'done' : 'incomplete'
}

const buildMetricRow = (
  key: string,
  label: string,
  unit: string,
  total: number,
  dayGoal: number | null,
  loggedDays: number
): ReportMetricRow => {
  const divisor = Math.max(loggedDays, 1)
  const avg = total / divisor
  const periodGoal = dayGoal === null ? null : dayGoal * loggedDays
  const completionPct = periodGoal && periodGoal > 0 ? Math.round((total / periodGoal) * 100) : null
  const delta = dayGoal === null ? null : round(avg - dayGoal)

  return {
    avg: round(avg),
    completionPct,
    delta,
    goal: dayGoal,
    key,
    label,
    status: resolveMetricStatus(total, periodGoal),
    unit,
  }
}

const sumMealMacro = (meals: RawMeal[], field: keyof MacroValues): number =>
  meals.reduce((total, meal) => total + ((meal.macro?.[field] as number | undefined) ?? 0), 0)

const buildDurationRussianLabel = (dayCount: number): string => {
  const weeks = Math.floor(dayCount / 7)
  const days = dayCount % 7
  const parts: string[] = []

  if (weeks > 0) parts.push(`${weeks} нед`)
  if (days > 0 || weeks === 0) parts.push(`${days} дн`)

  return parts.join(' ')
}

export interface BuildReportParams {
  from: string
  rawData: ClientRawData
  to: string
}

export const buildClientReport = ({ from, rawData, to }: BuildReportParams): ClientReport => {
  const dateKeys = buildDateKeys(from, to)
  const mealsByDay = groupByDateKey(rawData.meals)
  const waterByDay = groupByDateKey(rawData.waterRecords)
  const weightByDay = groupByDateKey(rawData.weightRecords)
  const activitiesByDay = groupByDateKey(rawData.activityRecords)

  const plan = rawData.nutritionPlan
  const kcalPlan = plan?.calories ?? null
  const waterGoalMl = rawData.profile.waterGoalMl ?? defaultWaterGoalMl

  const days: ReportDay[] = dateKeys.map((key) => {
    const dayMeals = mealsByDay.get(key) ?? []
    const dayWater = waterByDay.get(key) ?? []
    const dayWeight = weightByDay.get(key) ?? []
    const dayActivities = activitiesByDay.get(key) ?? []

    const foodKcal = Math.round(sumMealMacro(dayMeals, 'calories'))
    const waterMl = dayWater.reduce((total, record) => total + (record.volume ?? 0), 0)
    const dayMacro: MacroValues = {
      carbohydrates: sumMealMacro(dayMeals, 'carbohydrates'),
      fats: sumMealMacro(dayMeals, 'fats'),
      proteins: sumMealMacro(dayMeals, 'proteins'),
    }

    const meals: ReportMeal[] = dayMeals.map((meal) => ({
      kcal: Math.round(meal.macro?.calories ?? 0),
      macroShares: buildMacroShares(meal.macro),
      micronutrients: buildMicronutrients(meal.macro),
      name: meal.text?.trim() || 'Приём пищи',
      time: timeOf(meal.date),
    }))

    const activities: ReportActivity[] = dayActivities.map((activity: RawActivityRecord) => ({
      distanceKm: typeof activity.distance === 'number' ? activity.distance : null,
      durationLabel: durationLabel(typeof activity.duration === 'number' ? activity.duration : null),
      durationMin: typeof activity.duration === 'number' ? activity.duration : null,
      kcal: typeof activity.calories === 'number' ? activity.calories : null,
      name: activity.text?.trim() || 'Активность',
      time: timeOf(activity.date),
      waterMl: typeof activity.water_loss_ml === 'number' ? activity.water_loss_ml : null,
    }))

    const metricRows: ReportMetricRow[] = macroDefinitions.map((definition) =>
      buildMetricRow(
        definition.key,
        definition.label,
        'г',
        sumMealMacro(dayMeals, definition.key as keyof MacroValues),
        plan?.[definition.goalKey] ?? null,
        1
      )
    )

    const hasData =
      dayMeals.length > 0 || waterMl > 0 || dayWeight.length > 0 || dayActivities.length > 0

    return {
      activities,
      dateKey: key,
      foodKcal,
      foodMacroShares: buildMacroShares(dayMacro),
      foodPlan: kcalPlan,
      foodStatus: resolveMetricStatus(foodKcal, kcalPlan),
      hasData,
      label: dayjs.utc(key).format('dddd, D MMM YYYY'),
      meals,
      metricRows,
      status: hasData ? resolveMetricStatus(foodKcal, kcalPlan) : 'no-data',
      waterEntries: dayWater
        .map((record) => ({ ml: record.volume ?? 0, time: timeOf(record.date ?? record.createdAt) }))
        .filter((entry) => entry.ml > 0),
      waterGoalMl,
      waterMl,
      waterStatus: resolveMetricStatus(waterMl, waterGoalMl),
      weightLogs: dayWeight
        .map((record) => {
          const valueKg = weightToKg(record)

          return valueKg === null ? null : { time: timeOf(record.date), valueKg: round(valueKg) }
        })
        .filter((entry): entry is { time: string; valueKg: number } => entry !== null),
    }
  })

  const loggedFoodDays = days.filter((day) => day.meals.length > 0)
  const loggedDaysCount = loggedFoodDays.length
  const foodDaysDivisor = Math.max(loggedDaysCount, 1)
  const foodUnfilledDays = days.length - loggedDaysCount
  const waterUnfilledDays = days.filter((day) => day.waterMl === 0).length

  const totalKcal = loggedFoodDays.reduce((total, day) => total + day.foodKcal, 0)
  const avgKcal = totalKcal / foodDaysDivisor

  const macros: ReportMacro[] = macroDefinitions.map((definition) => {
    const macroTotal = rawData.meals.reduce(
      (sum, meal) => sum + ((meal.macro?.[definition.key as keyof MacroValues] as number | undefined) ?? 0),
      0
    )

    return {
      avgGrams: round(macroTotal / foodDaysDivisor),
      color: definition.color,
      goalGrams: plan?.[definition.goalKey] ?? null,
      key: definition.key,
      label: definition.label,
    }
  })

  const totalWater = days.reduce((total, day) => total + day.waterMl, 0)
  const loggedWaterDays = days.filter((day) => day.waterMl > 0).length

  const summaryTable: ReportMetricRow[] = [
    buildMetricRow('calories', 'Калории', 'ккал', totalKcal, kcalPlan, loggedDaysCount),
    ...macroDefinitions.map((definition) =>
      buildMetricRow(
        definition.key,
        definition.label,
        'г',
        rawData.meals.reduce(
          (sum, meal) => sum + ((meal.macro?.[definition.key as keyof MacroValues] as number | undefined) ?? 0),
          0
        ),
        plan?.[definition.goalKey] ?? null,
        loggedDaysCount
      )
    ),
    buildMetricRow('water', 'Вода', 'мл', totalWater, waterGoalMl, loggedWaterDays),
  ]

  const weightPoints: WeightPoint[] = rawData.weightRecords
    .map((record) => {
      const valueKg = weightToKg(record)
      const key = dateKeyOf(record.date)

      if (valueKg === null || !key) return null

      return { dateKey: key, label: dayjs.utc(key).format('D MMM'), valueKg: round(valueKg) }
    })
    .filter((point): point is WeightPoint => point !== null)
    .sort((left, right) => left.dateKey.localeCompare(right.dateKey))

  const weightStart = weightPoints.at(0) ?? null
  const weightEnd = weightPoints.at(-1) ?? null
  const weightDeltaKg = weightStart && weightEnd ? round(weightEnd.valueKg - weightStart.valueKg) : null

  const clientStatus = resolveClientStatus({ dateKeysCount: dateKeys.length, loggedDaysCount, summaryTable })

  const startLabel = dateKeys.length > 0 ? dayjs.utc(dateKeys[0]).format('D MMM') : ''
  const endLabel = dateKeys.length > 0 ? dayjs.utc(dateKeys[dateKeys.length - 1]).format('D MMM YYYY') : ''

  return {
    avgKcal: Math.round(avgKcal),
    clientStatus,
    days,
    durationLabel: buildDurationRussianLabel(dateKeys.length),
    foodUnfilledDays,
    highlights: buildHighlights({ clientStatus, summaryTable, weightDeltaKg }),
    kcalPlan,
    loggedDaysCount,
    macros,
    periodLabel: startLabel && endLabel ? `${startLabel} — ${endLabel}` : '',
    statCards: buildStatCards({ foodUnfilledDays, waterUnfilledDays, weightDeltaKg }),
    summaryTable,
    waterUnfilledDays,
    weightDeltaKg,
    weightPoints,
    weightStart,
  }
}

interface ResolveClientStatusParams {
  dateKeysCount: number
  loggedDaysCount: number
  summaryTable: ReportMetricRow[]
}

const resolveClientStatus = ({
  dateKeysCount,
  loggedDaysCount,
  summaryTable,
}: ResolveClientStatusParams): ClientStatus => {
  if (loggedDaysCount === 0) return 'no-data'

  const loggedRatio = dateKeysCount > 0 ? loggedDaysCount / dateKeysCount : 0
  const caloriesRow = summaryTable.find((row) => row.key === 'calories')
  const completion = caloriesRow?.completionPct ?? null

  if (
    loggedRatio < clientAttentionMinLoggedRatio ||
    (completion !== null && completion < clientAttentionMinCompletionPct)
  ) {
    return 'attention'
  }

  return 'good'
}

const pluralDays = (count: number): string => {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return 'день'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'дня'

  return 'дней'
}

interface BuildStatCardsParams {
  foodUnfilledDays: number
  waterUnfilledDays: number
  weightDeltaKg: number | null
}

const buildStatCards = ({
  foodUnfilledDays,
  waterUnfilledDays,
  weightDeltaKg,
}: BuildStatCardsParams): ReportStatCard[] => [
  {
    icon: 'weight',
    label: 'Вес',
    value: weightDeltaKg === null ? '—' : `${weightDeltaKg > 0 ? '+' : ''}${weightDeltaKg} кг`,
  },
  {
    icon: 'food',
    label: 'Питание',
    value: foodUnfilledDays === 0 ? 'Заполнено' : `Пропущено ${foodUnfilledDays} ${pluralDays(foodUnfilledDays)}`,
  },
  {
    icon: 'water',
    label: 'Вода',
    value: waterUnfilledDays === 0 ? 'Заполнено' : `Пропущено ${waterUnfilledDays} ${pluralDays(waterUnfilledDays)}`,
  },
]

interface BuildHighlightsParams {
  clientStatus: ClientStatus
  summaryTable: ReportMetricRow[]
  weightDeltaKg: number | null
}

const buildHighlights = ({
  clientStatus,
  summaryTable,
  weightDeltaKg,
}: BuildHighlightsParams): string[] => {
  const highlights: string[] = []

  if (weightDeltaKg !== null && weightDeltaKg !== 0) {
    const direction = weightDeltaKg < 0 ? 'снижение' : 'прибавка'

    highlights.push(`Вес: ${direction} ${Math.abs(weightDeltaKg)} кг за период`)
  }

  const exceeded = summaryTable.filter((row) => row.status === 'exceeded')
  const incomplete = summaryTable.filter((row) => row.status === 'incomplete')

  if (exceeded.length > 0) {
    highlights.push(`Превышение: ${exceeded.map((row) => row.label.toLowerCase()).join(', ')}`)
  }

  if (incomplete.length > 0) {
    highlights.push(`Недобор: ${incomplete.map((row) => row.label.toLowerCase()).join(', ')}`)
  }

  if (clientStatus === 'good' && highlights.length === 0) {
    highlights.push('Показатели в пределах плана')
  }

  return highlights
}
