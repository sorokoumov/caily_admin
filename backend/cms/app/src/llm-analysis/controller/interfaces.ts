import type { AnalyzeRequestDto } from '../service'

export interface AnalyzeArgs {
  input: AnalyzeRequestDto
}

export interface AnalyzeContext {
  state?: {
    user?: {
      id?: number | string | null
    }
  }
}

export interface GraphQLErrorLike extends Error {
  extensions: {
    code: string
    statusCode: number
  }
}
