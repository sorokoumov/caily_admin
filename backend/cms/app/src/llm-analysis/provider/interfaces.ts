export interface AnalysisImageInput {
  base64?: string | null
  dataUrl?: string | null
  detail?: string | null
  mimeType?: string | null
  url?: string | null
}

export interface AnalysisJsonSchemaFormat {
  description: string
  name: string
  schema: Record<string, unknown>
}

export interface AnalysisProviderRequest {
  images?: Array<AnalysisImageInput> | null
  model: string
  prompt: string
  schema: AnalysisJsonSchemaFormat
  text?: string | null
}
