import type { OpenAIImageDetail } from '../config/image-details'

export interface OpenAIRequestContentItemText {
  text: string
  type: 'input_text'
}

export interface OpenAIRequestContentItemImage {
  detail: OpenAIImageDetail
  image_url: string
  type: 'input_image'
}

export type OpenAIRequestContentItem = OpenAIRequestContentItemImage | OpenAIRequestContentItemText
