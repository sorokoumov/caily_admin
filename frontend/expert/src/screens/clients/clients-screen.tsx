import dayjs                  from 'dayjs'
import 'dayjs/locale/ru'
import { useEffect }          from 'react'
import { useMemo }            from 'react'
import { useState }           from 'react'
import { useNavigate }        from 'react-router-dom'

import type { ClientListItem } from '@/shared/api/types'

import { loadClients }         from '@/shared/api/data-source'
import { buildClientReport }   from '@/shared/report/build-report'
import { resolveGoalLabel }    from '@/shared/lib/goal'
import { resolveStatusColor }  from '@/shared/lib/goal'
import { last7DaysRange }      from '@/shared/lib/period'
import { Card }                from '@/ui/components'
import { Spinner }             from '@/ui/components'
import './clients-screen.css'

dayjs.locale('ru')

const initials = (name: string | null): string =>
  (name ?? '?')
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase()

const statusMeta: Record<'good' | 'attention' | 'no-data', { color: string; label: string }> = {
  attention: { color: 'var(--red-500)', label: 'Требует внимания' },
  good: { color: 'var(--blue-500)', label: 'Хороший прогресс' },
  'no-data': { color: 'var(--gray-400)', label: 'Нет данных' },
}

interface ClientRow {
  bars: { color: string; height: number; outlined: boolean }[]
  goal: string | null
  name: string | null
  profileDocumentId: string
  status: 'good' | 'attention' | 'no-data'
}

const resolveClientWindow = (item: ClientListItem, fallback: { from: string; to: string }) => {
  const dates = [
    ...item.rawData.meals,
    ...item.rawData.waterRecords,
    ...item.rawData.weightRecords,
    ...item.rawData.activityRecords,
  ]
    .map((record) => (record as { date?: string | null }).date)
    .filter((value): value is string => Boolean(value))
    .sort()

  const latest = dates.at(-1)

  if (!latest) return fallback

  const end = new Date(latest)
  const start = new Date(end)

  start.setUTCDate(start.getUTCDate() - 6)

  return { from: start.toISOString(), to: end.toISOString() }
}

const toRow = (item: ClientListItem, fallback: { from: string; to: string }): ClientRow => {
  const range = resolveClientWindow(item, fallback)
  const report = buildClientReport({ from: range.from, rawData: item.rawData, to: range.to })
  const days = report.days.slice(-7)
  const maxKcal = Math.max(1, ...days.map((day) => day.foodKcal))

  return {
    bars: days.map((day, index) => ({
      color: resolveStatusColor(day.status),
      height: day.hasData ? Math.max(22, (day.foodKcal / maxKcal) * 100) : 16,
      outlined: index === days.length - 1,
    })),
    goal: item.goal,
    name: item.name,
    profileDocumentId: item.profileDocumentId,
    status: report.clientStatus,
  }
}

export const ClientsScreen = () => {
  const navigate = useNavigate()
  const range = useMemo(() => last7DaysRange(), [])
  const [rows, setRows] = useState<ClientRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const today = useMemo(() => {
    const formatted = dayjs().format('dddd, D MMMM')

    return formatted.charAt(0).toUpperCase() + formatted.slice(1)
  }, [])

  useEffect(() => {
    loadClients(range.from, range.to)
      .then((items) => setRows(items.map((item) => toRow(item, range))))
      .catch((caught) =>
        setError(caught instanceof Error ? caught.message : 'Не удалось загрузить подопечных')
      )
  }, [range])

  if (error) {
    return <div className="clients__error">{error}</div>
  }

  if (!rows) {
    return <Spinner />
  }

  return (
    <div className="clients">
      <div className="clients__head">
        <h1 className="page-title">Подопечные</h1>
        <div className="clients__head-right">
          <span className="clients__date">{today}</span>
          <button className="clients__invite" onClick={() => navigate('/invite')} type="button">
            <span>+</span> Пригласить
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <Card>
          <p className="clients__empty">
            Пока нет подопечных. Пригласите клиента — кнопка «Пригласить» выше.
          </p>
        </Card>
      ) : (
        <Card flush>
          <table className="clients__table">
            <thead>
              <tr>
                <th>Подопечный</th>
                <th>Цель</th>
                <th>Динамика · 7 дней</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const meta = statusMeta[row.status]

                return (
                  <tr
                    key={row.profileDocumentId}
                    onClick={() => navigate(`/clients/${row.profileDocumentId}`)}
                  >
                    <td>
                      <div className="clients__person">
                        <span className="clients__avatar">{initials(row.name)}</span>
                        <div>
                          <div className="clients__name">{row.name ?? 'Без имени'}</div>
                          <div className="clients__status">
                            <span className="clients__status-dot" style={{ background: meta.color }} />
                            {meta.label}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="clients__goal">{resolveGoalLabel(row.goal)}</span>
                    </td>
                    <td>
                      <div className="clients__bars">
                        {row.bars.map((bar, index) => (
                          <span
                            className={`clients__bar ${bar.outlined ? 'clients__bar--today' : ''}`}
                            key={index}
                            style={{ background: bar.color, height: `${bar.height}%` }}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="clients__chevron">→</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
