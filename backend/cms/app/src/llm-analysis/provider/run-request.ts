import type { AnalysisProviderRequest } from './interfaces'

import { runOpenAIRequest }             from '../openai/client/run-openai-request'

export const runProviderRequest = async (request: AnalysisProviderRequest): Promise<string> =>
  runOpenAIRequest(request)
