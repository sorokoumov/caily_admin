export interface AnalysisQuotaUsage {
  photos: number
  textRequests: number
}

export interface AnalysisQuotaReservation {
  rollback: () => Promise<void>
}

export interface QuotaWindowState {
  checkedAt: Date
  resetRequired: boolean
  resetAt: Date
  used: AnalysisQuotaUsage
}

export interface AnalysisQuotaInput {
  images?: Array<unknown> | null
  text?: string | null
}

export interface ProfileAnalysisQuotaRecord {
  [key: string]: unknown
  id?: number | string | null
}
