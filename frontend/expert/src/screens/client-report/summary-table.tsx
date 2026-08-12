import type { MetricStatus }    from '@/shared/report/types'
import type { ReportMetricRow } from '@/shared/report/types'

import { Card }                 from '@/ui/components'

const statusColor: Record<MetricStatus, string> = {
  done: 'var(--green-500)',
  exceeded: 'var(--red-500)',
  incomplete: 'var(--macro-protein)',
  'no-data': 'var(--gray-300)',
}

const StatusLegend = () => (
  <div className="gtable__legend">
    <span className="gtable__legend-item">
      <span className="gtable__dot" style={{ background: statusColor.done }} />
      Готово
    </span>
    <span className="gtable__legend-item">
      <span className="gtable__dot" style={{ background: statusColor.incomplete }} />
      Неполно
    </span>
    <span className="gtable__legend-item">
      <span className="gtable__dot" style={{ background: statusColor.exceeded }} />
      Превышено
    </span>
  </div>
)

const formatValue = (value: number | null, unit: string): string =>
  value === null ? '—' : `${value} ${unit}`

export const SummaryTable = ({ rows }: { rows: ReportMetricRow[] }) => (
  <Card flush>
    <div className="gtable__head">
      <div className="gtable__title">Общая таблица</div>
      <StatusLegend />
    </div>
    <table className="gtable">
      <thead>
        <tr>
          <th>Показатель</th>
          <th>Среднее / день</th>
          <th>Цель</th>
          <th>Выполнение</th>
          <th>Разница</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <td className="gtable__metric">{row.label}</td>
            <td>{formatValue(row.avg, row.unit)}</td>
            <td>{formatValue(row.goal, row.unit)}</td>
            <td>
              <span className="gtable__achievement">
                <span className="gtable__dot" style={{ background: statusColor[row.status] }} />
                {row.completionPct === null ? '—' : `${row.completionPct}%`}
              </span>
            </td>
            <td
              style={{
                color:
                  row.delta === null
                    ? 'var(--text-secondary)'
                    : row.delta < 0
                      ? 'var(--red-500)'
                      : 'var(--green-600)',
              }}
            >
              {row.delta === null ? '—' : `${row.delta > 0 ? '+' : ''}${row.delta} ${row.unit}`}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </Card>
)
