import type { ActivityRequestDto }  from '../dto/activity/request'
import type { ActivityResponseDto } from '../dto/activity/response'
import type { FoodRequestDto }      from '../dto/food/request'
import type { FoodResponseDto }     from '../dto/food/response'

import { AppError }                 from '../error/app-error'
import { activityType }             from '../dto/activity/request'
import { foodType }                 from '../dto/food/request'
import { appErrorCodes }            from '../error/app-error'
import { analyzeActivity }          from './analyze/activity'
import { analyzeFood }              from './analyze/food'

export type AnalyzeRequestDto = ActivityRequestDto | FoodRequestDto

export type AnalyzeResponseDto =
  | {
      activity: ActivityResponseDto
      food: null
      type: typeof activityType
    }
  | {
      activity: null
      food: FoodResponseDto
      type: typeof foodType
    }

const isActivityRequest = (input: AnalyzeRequestDto): input is ActivityRequestDto =>
  input.type === activityType

const isFoodRequest = (input: AnalyzeRequestDto): input is FoodRequestDto => input.type === foodType

export const analyze = async (input: AnalyzeRequestDto): Promise<AnalyzeResponseDto> => {
  if (isActivityRequest(input)) {
    const activity = await analyzeActivity(input)

    return { type: activityType, activity, food: null }
  }

  if (isFoodRequest(input)) {
    const food = await analyzeFood(input)

    return { type: foodType, activity: null, food }
  }

  throw new AppError({
    code: appErrorCodes.validation,
    message: 'Unsupported analysis type',
    statusCode: 400,
  })
}
