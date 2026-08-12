import { analysisErrorMessages } from '../constants'

export const getUnknownErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message.trim().length > 0
    ? error.message
    : analysisErrorMessages.unknownError
