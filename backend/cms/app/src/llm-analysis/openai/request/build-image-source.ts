import type { AnalysisImageInput }        from '../../provider/interfaces'

import { ProviderRequestValidationError } from '../../provider/errors'
import { normalizeString }                from '../../utils'

export const buildImageSource = (image: AnalysisImageInput, index: number): string => {
  const url = normalizeString(image.url)
  if (url) {
    return url
  }

  const dataUrl = normalizeString(image.dataUrl)
  if (dataUrl) {
    return dataUrl
  }

  const base64 = normalizeString(image.base64)
  if (!base64) {
    throw new ProviderRequestValidationError(
      `Analysis image at index ${index} must contain one of: url, dataUrl, or base64`
    )
  }

  const mimeType = normalizeString(image.mimeType)
  if (!mimeType) {
    throw new ProviderRequestValidationError(
      'Analysis image `mimeType` is required when `base64` is provided'
    )
  }

  return `data:${mimeType};base64,${base64}`
}
