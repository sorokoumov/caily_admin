import type { AnalysisProviderRequest }   from '../../provider/interfaces'

import { ProviderEmptyResponseError }     from '../../provider/errors'
import { ProviderRequestValidationError } from '../../provider/errors'
import { normalizeString }                from '../../utils'
import { openAIDefaults }                 from '../config'
import { createProviderError }            from '../errors'
import { buildOpenAIRequestContent }      from '../request'
import { getOpenAIClient }                from './get-openai-client'

export const runOpenAIRequest = async (request: AnalysisProviderRequest): Promise<string> => {
  const prompt = normalizeString(request.prompt)

  if (!prompt) {
    throw new ProviderRequestValidationError('Analysis prompt cannot be empty')
  }

  const responseContent = buildOpenAIRequestContent(request)
  const openAIClient = getOpenAIClient()

  let response
  try {
    // TODO: Add explicit token limits once product requirements are finalized.
    response = await openAIClient.responses.create({
      model: request.model,
      instructions: prompt,
      input: [{ role: openAIDefaults.userRole, content: responseContent }],
      text: {
        format: {
          type: 'json_schema',
          name: request.schema.name,
          description: request.schema.description,
          schema: request.schema.schema,
          strict: true,
        },
        verbosity: openAIDefaults.responseVerbosity,
      },
    })
  } catch (error) {
    throw createProviderError(error)
  }

  if (response.error) {
    throw createProviderError(response.error)
  }

  const output = typeof response.output_text === 'string' ? response.output_text.trim() : ''

  if (output.length === 0) {
    throw new ProviderEmptyResponseError('AI provider returned an empty response for analysis')
  }

  return output
}
