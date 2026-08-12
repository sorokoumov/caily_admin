import type { AnalysisProviderRequest }     from '../../provider/interfaces'
import type { OpenAIRequestContentItem }    from './interfaces'

import { normalizeString }                  from '../../utils'
import { openAIDefaults }                   from '../config'
import { buildImageSource }                 from './build-image-source'
import { normalizeImageDetail }             from './normalize-image-detail'
import { validateOpenAIImageSourceLengths } from './validate-request'
import { validateOpenAIRequestInput }       from './validate-request'

export const buildOpenAIRequestContent = (
  request: AnalysisProviderRequest
): Array<OpenAIRequestContentItem> => {
  const text = normalizeString(request.text)
  const images = request.images ?? []

  validateOpenAIRequestInput({
    imageCount: images.length,
    textLength: text ? text.length : null,
  })

  const content: Array<OpenAIRequestContentItem> = [
    {
      type: 'input_text',
      text: openAIDefaults.responseReminderText,
    },
  ]

  if (text) {
    content.push({
      type: 'input_text',
      text,
    })
  }

  let totalImageSourceLength = 0

  for (const [index, image] of images.entries()) {
    const imageSource = buildImageSource(image, index)
    totalImageSourceLength += imageSource.length

    validateOpenAIImageSourceLengths({
      imageIndex: index,
      sourceLength: imageSource.length,
      totalSourceLength: totalImageSourceLength,
    })

    content.push({
      type: 'input_image',
      image_url: imageSource,
      detail: normalizeImageDetail(image.detail),
    })
  }

  return content
}
