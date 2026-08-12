import { useState }        from 'react'

import type { MetricStatus } from '@/shared/report/types'
import type { ReportDay }   from '@/shared/report/types'

import { Badge }            from '@/ui/components'
import { MacroBar }         from '@/ui/components'

const statusColor: Record<MetricStatus, string> = {
  done: 'var(--green-500)',
  exceeded: 'var(--red-500)',
  incomplete: 'var(--macro-protein)',
  'no-data': 'var(--gray-300)',
}

const capitalize = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1)

const FoodWaterTotals = ({ day }: { day: ReportDay }) => (
  <div className="dd__totals">
    <div className="dd__total-card">
      <div className="dd__total-label">🍽 Питание · ккал</div>
      <div className="dd__total-value">
        {day.foodKcal}
        {day.foodPlan ? <span className="dd__total-goal"> из {day.foodPlan}</span> : null}
      </div>
      <div className="dd__total-bar">
        <MacroBar segments={day.foodMacroShares.map((share) => ({ color: share.color, value: share.percent }))} />
      </div>
      <div className="dd__shares">
        {day.foodMacroShares.map((share) => (
          <span className="dd__share" key={share.label}>
            <span className="dd__share-dot" style={{ background: share.color }} />
            {share.label}: {share.percent}%
          </span>
        ))}
      </div>
    </div>

    <div className="dd__total-card dd__total-card--water">
      <div className="dd__total-label">💧 Вода · мл</div>
      <div className="dd__total-value">
        {day.waterMl}
        {day.waterGoalMl ? <span className="dd__total-goal"> из {day.waterGoalMl}</span> : null}
      </div>
      <div className="dd__wave" />
    </div>
  </div>
)

const DayMetricsTable = ({ day }: { day: ReportDay }) => (
  <table className="dd__table">
    <thead>
      <tr>
        <th>Показатель</th>
        <th>Факт</th>
        <th>Цель</th>
        <th>Выполнение</th>
        <th>Разница</th>
      </tr>
    </thead>
    <tbody>
      {day.metricRows.map((row) => (
        <tr key={row.key}>
          <td>{row.label}</td>
          <td>
            {row.avg} {row.unit}
          </td>
          <td>{row.goal === null ? '—' : `${row.goal} ${row.unit}`}</td>
          <td>
            <span className="gtable__achievement">
              <span className="gtable__dot" style={{ background: statusColor[row.status] }} />
              {row.completionPct === null ? '—' : `${row.completionPct}%`}
            </span>
          </td>
          <td style={{ color: (row.delta ?? 0) < 0 ? 'var(--red-500)' : 'var(--green-600)' }}>
            {row.delta === null ? '—' : `${row.delta > 0 ? '+' : ''}${row.delta} ${row.unit}`}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
)

const MealsSection = ({ day }: { day: ReportDay }) => {
  if (day.meals.length === 0) return null

  return (
    <div className="dd__section">
      <div className="dd__section-title">Приёмы пищи</div>
      {day.meals.map((meal, index) => (
        <div className="dd__meal" key={index}>
          <div className="dd__meal-head">
            <span className="dd__time">{meal.time}</span>
            <div className="dd__meal-main">
              <div className="dd__meal-kcal-row">
                <span className="dd__meal-kcal">{meal.kcal} ккал</span>
                <span className="dd__meal-bar">
                  <MacroBar segments={meal.macroShares.map((share) => ({ color: share.color, value: share.percent }))} />
                </span>
              </div>
              <div className="dd__meal-name">{meal.name}</div>
            </div>
          </div>
          {meal.micronutrients.length > 0 ? (
            <div className="dd__micros">
              {meal.micronutrients.map((nutrient) => (
                <span className="dd__micro" key={nutrient.label}>
                  <span className="dd__micro-label">{nutrient.label}</span>
                  <span className="dd__micro-value">{nutrient.value}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

const WaterSection = ({ day }: { day: ReportDay }) => {
  if (day.waterEntries.length === 0) return null

  return (
    <div className="dd__section">
      <div className="dd__section-title">💧 Вода</div>
      <div className="dd__water-row">
        {day.waterEntries.map((entry, index) => (
          <span className="dd__water-entry" key={index}>
            <span className="dd__time">{entry.time}</span>
            <b>{entry.ml} мл</b>
          </span>
        ))}
      </div>
    </div>
  )
}

const ActivitySection = ({ day }: { day: ReportDay }) => {
  if (day.activities.length === 0) return null

  return (
    <div className="dd__section">
      <div className="dd__section-title">⚡ Активность</div>
      <table className="dd__table">
        <thead>
          <tr>
            <th>Время</th>
            <th>Активность</th>
            <th>Ккал</th>
            <th>Вода</th>
            <th>Км</th>
          </tr>
        </thead>
        <tbody>
          {day.activities.map((activity, index) => (
            <tr key={index}>
              <td>{activity.time}</td>
              <td>
                {activity.name}
                {activity.durationLabel ? <span className="dd__muted"> · {activity.durationLabel}</span> : null}
              </td>
              <td>{activity.kcal === null ? '—' : `${activity.kcal} ккал`}</td>
              <td>{activity.waterMl === null ? '—' : `${activity.waterMl} мл`}</td>
              <td>{activity.distanceKm === null ? '—' : `${activity.distanceKm} км`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const WeightSection = ({ day }: { day: ReportDay }) => {
  if (day.weightLogs.length === 0) return null

  return (
    <div className="dd__section">
      <div className="dd__section-title">⚖ Вес</div>
      {day.weightLogs.map((log, index) => (
        <div className="dd__water-entry" key={index}>
          <span className="dd__time">{log.time}</span>
          <b>{log.valueKg} кг</b>
        </div>
      ))}
    </div>
  )
}

export const DayDetail = ({ day, defaultOpen = false }: { day: ReportDay; defaultOpen?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="dd">
      <button className="dd__header" onClick={() => setOpen(!open)} type="button">
        <span className="dd__date">📅 {capitalize(day.label)}</span>
        {day.hasData ? <Badge tone="good">Записано</Badge> : <Badge tone="neutral">Нет записей</Badge>}
        <span className="dd__header-summary">
          {day.foodKcal} ккал{day.foodPlan ? ` из ${day.foodPlan}` : ''} · {day.waterMl} мл
        </span>
        <span className="dd__chevron">{open ? '▲' : '▼'}</span>
      </button>

      {open ? (
        <div className="dd__body">
          {!day.hasData ? (
            <div className="dd__empty">Записей за этот день нет.</div>
          ) : (
            <>
              <FoodWaterTotals day={day} />
              <DayMetricsTable day={day} />
              <WeightSection day={day} />
              <MealsSection day={day} />
              <WaterSection day={day} />
              <ActivitySection day={day} />
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}
