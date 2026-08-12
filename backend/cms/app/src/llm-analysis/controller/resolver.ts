import type { Core }                     from '@strapi/strapi'

import type { AnalysisQuotaReservation } from '../service/quota'
import type { AnalyzeArgs }              from './interfaces'
import type { AnalyzeContext }           from './interfaces'
import type { GraphQLErrorLike }         from './interfaces'

import { mapAnalysisError }              from '../error'
import { analyze }                       from '../service'
import { acquireAnalysisSlot }           from '../service/guard'
import { countAnalysisQuotaUsage }       from '../service/quota'
import { reserveProfileAnalysisQuota }   from '../service/quota'
import { normalizeString }               from '../utils'
import { graphqlResolverConfig }         from './constants'
import { resolverLogMessages }           from './constants'
import { shouldRollbackReservation }     from './quota-rollback-policy'
import { graphqlTypeDefs }               from './schema'

const createGraphQLError = (
  message: string,
  code: string,
  statusCode: number
): GraphQLErrorLike => {
  const graphQLError = new Error(message) as GraphQLErrorLike
  graphQLError.name = 'GraphQLError'
  graphQLError.extensions = {
    code,
    statusCode,
  }

  return graphQLError
}

const shouldLogAsWarning = (statusCode: number): boolean => statusCode < 500

const readAnalysisUserKey = (args: AnalyzeArgs): string | null =>
  normalizeString(args.input.profileDocumentId)

const rollbackQuotaReservation = async (
  strapi: Core.Strapi,
  reservation: AnalysisQuotaReservation | null
): Promise<void> => {
  if (!reservation) {
    return
  }

  try {
    await reservation.rollback()
  } catch (rollbackError) {
    const message = rollbackError instanceof Error ? rollbackError.message : String(rollbackError)

    strapi.log.error(`AI analysis quota rollback failed: ${message}`)
  }
}

const createAnalyzeResolver = (strapi: Core.Strapi) =>
  async (_parent: unknown, args: AnalyzeArgs, _context: AnalyzeContext = {}) => {
    let releaseSlot: (() => void) | null = null

    try {
      releaseSlot = acquireAnalysisSlot(readAnalysisUserKey(args))
      const quotaReservation = await reserveProfileAnalysisQuota({
        profileDocumentId: args.input.profileDocumentId,
        strapi,
        usage: countAnalysisQuotaUsage(args.input),
      })

      try {
        return await analyze(args.input)
      } catch (error) {
        if (shouldRollbackReservation(error)) {
          await rollbackQuotaReservation(strapi, quotaReservation)
        }

        throw error
      }
    } catch (error) {
      const appError = mapAnalysisError(error)
      const logMessage =
        `${resolverLogMessages.failedPrefix} type=${args.input.type} ` +
        `code=${appError.code} ${appError.logMessage}`

      ;(shouldLogAsWarning(appError.statusCode) ? strapi.log.warn : strapi.log.error)(logMessage)

      throw createGraphQLError(appError.message, appError.code, appError.statusCode)
    } finally {
      releaseSlot?.()
    }
  }

const llmAnalysisGraphQLExtension = ({ strapi }: { strapi: Core.Strapi }) => ({
  typeDefs: graphqlTypeDefs,
  resolvers: {
    Mutation: {
      analyze: createAnalyzeResolver(strapi),
    },
  },
  resolversConfig: {
    [graphqlResolverConfig.mutationPath]: {
      auth: graphqlResolverConfig.auth,
    },
  },
})

export default llmAnalysisGraphQLExtension
