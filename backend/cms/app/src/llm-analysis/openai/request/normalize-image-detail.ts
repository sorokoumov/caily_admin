import type { OpenAIImageDetail } from '../config/image-details'

import { normalizeString }        from '../../utils'
import { allowedImageDetails }    from '../config'
import { defaultImageDetail }     from '../config'

const legacyOriginalImageDetail = 'original'

const isOpenAIImageDetail = (value: string): value is OpenAIImageDetail =>
  (allowedImageDetails as ReadonlyArray<string>).includes(value)

export const normalizeImageDetail = (detail: string | null | undefined): OpenAIImageDetail => {
  const normalized = normalizeString(detail)

  if (!normalized) {
    return defaultImageDetail
  }

  if (normalized === legacyOriginalImageDetail) {
    return defaultImageDetail
  }

  return isOpenAIImageDetail(normalized) ? normalized : defaultImageDetail
}
