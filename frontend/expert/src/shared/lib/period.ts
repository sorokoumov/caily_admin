import dayjs from 'dayjs'
import utc   from 'dayjs/plugin/utc'

dayjs.extend(utc)

export type PeriodKey = 'today' | 'yesterday' | 'week' | 'month'

export interface PeriodRange {
  from: string
  to: string
}

export const resolvePeriodRange = (period: PeriodKey): PeriodRange => {
  const now = dayjs.utc()

  switch (period) {
    case 'today':
      return { from: now.startOf('day').toISOString(), to: now.endOf('day').toISOString() }
    case 'yesterday': {
      const yesterday = now.subtract(1, 'day')

      return {
        from: yesterday.startOf('day').toISOString(),
        to: yesterday.endOf('day').toISOString(),
      }
    }
    case 'week':
      return {
        from: now.subtract(6, 'day').startOf('day').toISOString(),
        to: now.endOf('day').toISOString(),
      }
    case 'month':
      return {
        from: now.subtract(29, 'day').startOf('day').toISOString(),
        to: now.endOf('day').toISOString(),
      }
    default:
      return { from: now.startOf('day').toISOString(), to: now.endOf('day').toISOString() }
  }
}

export const last7DaysRange = (): PeriodRange => resolvePeriodRange('week')
