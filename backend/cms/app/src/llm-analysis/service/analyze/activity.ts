import type { ActivityRequestDto }     from '../../dto/activity/request'
import type { ActivityResponseDto }    from '../../dto/activity/response'

import { parseActivityAnalysisResult } from '../../parser'
import { runProviderRequest }          from '../../provider'
import { resolveModelName }            from '../model/resolve-model-name'
import { getAnalysisPrompt }           from '../prompt/get-analysis-prompt'
import { activitySchemaFormat }        from '../schema/activity'

const promptFileName = 'activity.md'

const modelEnvVars = ['AI_ACTIVITY_ANALYSIS_MODEL', 'AI_ANALYSIS_MODEL', 'AI_MODEL'] as const

export const analyzeActivity = async (input: ActivityRequestDto): Promise<ActivityResponseDto> => {
  const rawResponse = await runProviderRequest({
    model: resolveModelName(modelEnvVars),
    prompt: await getAnalysisPrompt(promptFileName),
    schema: activitySchemaFormat,
    text: input.text,
    images: input.images,
  })

  return parseActivityAnalysisResult(rawResponse)
}
