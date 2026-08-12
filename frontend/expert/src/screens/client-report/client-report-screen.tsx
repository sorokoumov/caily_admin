import { useCallback }        from 'react'
import { useEffect }           from 'react'
import { useMemo }             from 'react'
import { useState }            from 'react'
import { Link }                from 'react-router-dom'
import { useParams }           from 'react-router-dom'

import type { ClientRawData }  from '@/shared/api/types'
import type { PeriodKey }      from '@/shared/lib/period'

import { isDemoMode }          from '@/shared/api/data-source'
import { loadClientRawData }   from '@/shared/api/data-source'
import { buildClientReport }   from '@/shared/report/build-report'
import { resolvePeriodRange }  from '@/shared/lib/period'
import { SegmentedControl }    from '@/ui/components'
import { Spinner }             from '@/ui/components'
import { Button }              from '@/ui/components'

import { PlanEditor }          from './plan-editor'
import { ReportView }          from './report-view'
import './client-report-screen.css'

const periodOptions: { label: string; value: PeriodKey }[] = [
  { label: 'Сегодня', value: 'today' },
  { label: 'Вчера', value: 'yesterday' },
  { label: '7 дней', value: 'week' },
  { label: '30 дней', value: 'month' },
]

export const ClientReportScreen = () => {
  const { profileDocumentId = '' } = useParams()
  // Demo/stage data is historical, so default to a 30-day window that still
  // catches it; the live product defaults to the current week.
  const [period, setPeriod] = useState<PeriodKey>(isDemoMode ? 'month' : 'week')
  const [rawData, setRawData] = useState<ClientRawData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)

  const range = useMemo(() => resolvePeriodRange(period), [period])

  const load = useCallback(() => {
    setLoading(true)
    loadClientRawData(profileDocumentId, range.from, range.to)
      .then(setRawData)
      .catch((caught) =>
        setError(caught instanceof Error ? caught.message : 'Не удалось загрузить отчёт')
      )
      .finally(() => setLoading(false))
  }, [profileDocumentId, range])

  useEffect(load, [load])

  const report = useMemo(
    () => (rawData ? buildClientReport({ from: range.from, rawData, to: range.to }) : null),
    [rawData, range]
  )

  if (error) {
    return <div className="report__error">{error}</div>
  }

  if (!rawData || !report) {
    return <Spinner />
  }

  const profile = rawData.profile

  return (
    <div className="report">
      <Link className="report__back" to="/clients">
        ← Все подопечные
      </Link>

      {loading ? <div className="report__reloading">Обновление…</div> : null}

      <ReportView
        actions={
          <>
            <SegmentedControl onChange={setPeriod} options={periodOptions} value={period} />
            <Button variant="secondary" onClick={() => setEditing(true)}>
              Изменить план
            </Button>
          </>
        }
        profile={profile}
        report={report}
      />

      {editing ? (
        <PlanEditor
          nutritionPlan={rawData.nutritionPlan}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false)
            load()
          }}
          profileDocumentId={profileDocumentId}
          waterGoalMl={profile.waterGoalMl ?? null}
        />
      ) : null}
    </div>
  )
}
