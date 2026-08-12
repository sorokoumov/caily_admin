export const foodType = 'FOOD' as const

export interface FoodImageRequestDto {
  base64?: string | null
  dataUrl?: string | null
  detail?: string | null
  mimeType?: string | null
  url?: string | null
}

export interface FoodRequestDto {
  images?: Array<FoodImageRequestDto> | null
  profileDocumentId: string
  text?: string | null
  type: typeof foodType
}
