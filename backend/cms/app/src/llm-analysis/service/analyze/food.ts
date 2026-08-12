import type { FoodRequestDto }  from '../../dto/food/request'
import type { FoodResponseDto } from '../../dto/food/response'

import { food }                 from '../../parser'
import { runProviderRequest }   from '../../provider'
import { resolveModelName }     from '../model/resolve-model-name'
import { getAnalysisPrompt }    from '../prompt/get-analysis-prompt'
import { foodSchemaFormat }     from '../schema/food'

const promptFileName = 'food.md'

const modelEnvVars = [
  'AI_FOOD_ANALYSIS_MODEL',
  'AI_MEAL_ANALYSIS_MODEL',
  'AI_ANALYSIS_MODEL',
  'AI_MODEL',
] as const

export const analyzeFood = async (input: FoodRequestDto): Promise<FoodResponseDto> => {
  const rawResponse = await runProviderRequest({
    model: resolveModelName(modelEnvVars),
    prompt: await getAnalysisPrompt(promptFileName),
    schema: foodSchemaFormat,
    text: input.text,
    images: input.images,
  })

  return food(rawResponse)
}
