import type { GraphQLErrorLike } from '../controller/interfaces'

export interface ExpertAreaErrorDescriptor {
  code: string
  message: string
  statusCode: number
}

export const createExpertAreaError = (descriptor: ExpertAreaErrorDescriptor): GraphQLErrorLike => {
  const graphQLError = new Error(descriptor.message) as GraphQLErrorLike

  graphQLError.name = 'GraphQLError'
  graphQLError.extensions = {
    code: descriptor.code,
    statusCode: descriptor.statusCode,
  }

  return graphQLError
}
