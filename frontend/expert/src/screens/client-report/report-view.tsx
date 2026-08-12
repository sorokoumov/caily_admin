import type { ClientReport }   from '@/shared/report/types'
import type { ReportMacro }    from '@/shared/report/types'
import type { ReportStatCard } from '@/shared/report/types'
import type { RawProfile }     from '@/shared/api/types'

import { resolveGoalLabel }    from '@/shared/lib/goal'
import { Card }                from '@/ui/components'
import { MacroBreakdownBar }   from '@/ui/macro-breakdown-bar'
import { WeightChart }         from '@/ui/weight-chart'

import { DayDetail }           from './day-detail'
import { SummaryTable }        from './summary-table'

const statCardIcon: Record<ReportStatCard['icon'], string> = {
  food: '🍽',
  water: '💧',
  weight: '⚖',
}

const macroGrams = (macros: ReportMacro[], key: string): number =>
  macros.find((macro) => macro.key === key)?.avgGrams ?? 0

const StatusPill = ({ status }: { status: 'good' | 'attention' | 'no-data' }) => {
  if (status === 'attention') {
    return <span className="rv__status rv__status--attention">⚠ Требует внимания</span>
  }

  if (status === 'no-data') {
    return <span className="rv__status rv__status--neutral">Нет данных</span>
  }

  return <span className="rv__status rv__status--good">Хороший прогресс</span>
}

export const ReportView = ({
  actions,
  profile,
  report,
}: {
  actions?: React.ReactNode
  profile: RawProfile
  report: ClientReport
}) => (
  <>
    <div className="rv__topbar">
      <span className="rv__period">
        {report.periodLabel}
        {report.durationLabel ? <span className="rv__duration"> · {report.durationLabel}</span> : null}
      </span>
      <span className="rv__username">{profile.name ?? 'Подопечный'}</span>
      <span className="rv__purpose">Цель: {resolveGoalLabel(profile.goal ?? null)}</span>
    </div>

    {actions ? <div className="rv__actions">{actions}</div> : null}

    <div className="rv__grid">
      <Card>
        <div className="rv__card-label">Средние ккал за день</div>
        <div className="rv__stat">
          {report.avgKcal}
          {report.kcalPlan ? <span className="rv__stat-goal"> из {report.kcalPlan}</span> : null}
        </div>
        <div style={{ margin: '14px 0 10px' }}>
          <MacroBreakdownBar
            carbGrams={macroGrams(report.macros, 'carbohydrates')}
            fatGrams={macroGrams(report.macros, 'fats')}
            fiberGrams={macroGrams(report.macros, 'fiber')}
            proteinGrams={macroGrams(report.macros, 'proteins')}
            sugarGrams={macroGrams(report.macros, 'sugar')}
          />
        </div>
        <div className="rv__macros">
          {report.macros.map((macro) => (
            <span className="rv__macro" key={macro.label}>
              <span className="rv__macro-dot" style={{ background: macro.color }} />
              {macro.label}: <b>{macro.avgGrams} г</b>
              {macro.goalGrams ? <span className="rv__macro-goal"> / {macro.goalGrams}</span> : null}
            </span>
          ))}
        </div>
      </Card>

      <Card>
        <div className="rv__card-label">
          Динамика веса{report.weightStart ? ` · старт ${report.weightStart.valueKg} кг` : ''}
        </div>
        <WeightChart points={report.weightPoints.map((point) => ({ label: point.label, value: point.valueKg }))} />
      </Card>
    </div>

    <div className="rv__status-row">
      <span className="rv__status-label">Статус:</span>
      <StatusPill status={report.clientStatus} />
    </div>

    <div className="rv__stat-cards">
      {report.statCards.map((card) => (
        <div className="rv__stat-card" key={card.label}>
          <div className="rv__stat-card-label">
            {statCardIcon[card.icon]} {card.label}
          </div>
          <div className="rv__stat-card-value">{card.value}</div>
        </div>
      ))}
    </div>

    <SummaryTable rows={report.summaryTable} />

    {report.highlights.length > 0 ? (
      <Card>
        <div className="rv__card-label">💡 Ключевое</div>
        <ul className="rv__highlights">
          {report.highlights.map((highlight, index) => (
            <li key={index}>{highlight}</li>
          ))}
        </ul>
      </Card>
    ) : null}

    <div className="rv__days">
      <div className="rv__days-title">Отчёт по дням</div>
      {(() => {
        const firstWithData = report.days.findIndex((day) => day.hasData)

        return report.days.map((day, index) => (
          <DayDetail day={day} defaultOpen={index === firstWithData} key={day.dateKey} />
        ))
      })()}
    </div>
  </>
)
