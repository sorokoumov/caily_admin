import { AppError }      from '../../error'
import { appErrorCodes } from '../../error'

const invalidResponseMessage =
  'AI analysis service returned an invalid response. Please try again later.'

export const createInvalidAnalysisResponseError = (reason: string): AppError =>
  new AppError({
    code: appErrorCodes.invalidResponse,
    message: invalidResponseMessage,
    statusCode: 502,
    logMessage: `AI provider returned invalid JSON for analysis: ${reason}`,
  })
