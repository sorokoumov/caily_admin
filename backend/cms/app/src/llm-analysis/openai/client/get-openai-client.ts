import OpenAI                         from 'openai'

import { ProviderConfigurationError } from '../../provider/errors'
import { normalizeString }            from '../../utils'
import { parsePositiveInteger }       from '../../utils'
import { openAIDefaults }             from '../config'
import { openAIEnv }                  from '../config'

let cachedOpenAIClient: OpenAI | null = null

export const getOpenAIClient = (): OpenAI => {
  if (cachedOpenAIClient) {
    return cachedOpenAIClient
  }

  const apiKey = normalizeString(process.env[openAIEnv.apiKey])
  if (!apiKey) {
    throw new ProviderConfigurationError('OPENAI_API_KEY is required for AI analysis')
  }

  cachedOpenAIClient = new OpenAI({
    apiKey,
    maxRetries: parsePositiveInteger(process.env[openAIEnv.maxRetries], openAIDefaults.maxRetries),
    timeout: parsePositiveInteger(process.env[openAIEnv.timeoutMs], openAIDefaults.timeoutMs),
  })

  return cachedOpenAIClient
}
