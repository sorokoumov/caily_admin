import { normalizeString } from './normalize-string'

export const parsePositiveInteger = (value: string | undefined, fallback: number): number => {
  const normalized = normalizeString(value)

  if (!normalized) {
    return fallback
  }

  const parsed = Number.parseInt(normalized, 10)

  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}
