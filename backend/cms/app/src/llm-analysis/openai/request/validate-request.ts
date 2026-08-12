import { ProviderRequestValidationError } from '../../provider/errors'
import { openAIRequestLimits }            from '../config'

export const validateOpenAIRequestInput = (input: {
  imageCount: number
  textLength: number | null
}): void => {
  const { imageCount, textLength } = input

  if (!textLength && imageCount === 0) {
    throw new ProviderRequestValidationError('Analysis requires text or at least one image')
  }

  if (imageCount > openAIRequestLimits.maxImages) {
    throw new ProviderRequestValidationError(
      `Analysis supports at most ${openAIRequestLimits.maxImages} images`
    )
  }

  if (typeof textLength === 'number' && textLength > openAIRequestLimits.maxTextLength) {
    throw new ProviderRequestValidationError(
      `Analysis text exceeds ${openAIRequestLimits.maxTextLength} characters`
    )
  }
}

export const validateOpenAIImageSourceLengths = (input: {
  imageIndex: number
  sourceLength: number
  totalSourceLength: number
}): void => {
  if (input.sourceLength > openAIRequestLimits.maxImageSourceLength) {
    throw new ProviderRequestValidationError(
      `Analysis image at index ${input.imageIndex} exceeds ${openAIRequestLimits.maxImageSourceLength} characters`
    )
  }

  if (input.totalSourceLength > openAIRequestLimits.maxTotalImageSourceLength) {
    throw new ProviderRequestValidationError(
      `Analysis images exceed ${openAIRequestLimits.maxTotalImageSourceLength} characters in total`
    )
  }
}
