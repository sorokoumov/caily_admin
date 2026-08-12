export const activityType = 'ACTIVITY' as const

export interface ActivityImageRequestDto {
  base64?: string | null
  dataUrl?: string | null
  detail?: string | null
  mimeType?: string | null
  url?: string | null
}

export interface ActivityRequestDto {
  images?: Array<ActivityImageRequestDto> | null
  profileDocumentId: string
  text?: string | null
  type: typeof activityType
}
