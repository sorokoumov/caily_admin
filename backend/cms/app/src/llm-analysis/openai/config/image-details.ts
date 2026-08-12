const imageDetails = {
  auto: 'auto',
  high: 'high',
  low: 'low',
} as const

export const allowedImageDetails = Object.values(imageDetails)

export type OpenAIImageDetail = (typeof imageDetails)[keyof typeof imageDetails]

export const defaultImageDetail: OpenAIImageDetail = imageDetails.auto
