import { defaultProviderMessage } from './constants'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export const readProviderStatusCode = (value: unknown): number | null =>
  isRecord(value) && typeof value.status === 'number' && Number.isFinite(value.status)
    ? value.status
    : null

export const readProviderMessage = (value: unknown): string =>
  isRecord(value) && typeof value.message === 'string' && value.message.trim().length > 0
    ? value.message.trim()
    : defaultProviderMessage
