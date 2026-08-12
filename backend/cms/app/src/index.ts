import type { Core }               from '@strapi/strapi'

import expertAreaGraphQLExtension  from './expert-area'
import llmAnalysisGraphQLExtension from './llm-analysis'

interface GraphQLExtensionService {
  use: (extension: typeof llmAnalysisGraphQLExtension | typeof expertAreaGraphQLExtension) => void
}

const register = ({ strapi }: { strapi: Core.Strapi }) => {
  const extensionService: GraphQLExtensionService = strapi.plugin('graphql').service('extension')

  extensionService.use(llmAnalysisGraphQLExtension)
  extensionService.use(expertAreaGraphQLExtension)
}

export default {
  register,
}
