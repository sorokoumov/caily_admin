import type { Core }                 from '@strapi/strapi'

import type { ExpertAreaContext }    from './interfaces'
import type { ExpertRecord }         from './interfaces'
import type { GraphQLErrorLike }     from './interfaces'

import { graphqlTypeDefs }           from './schema'
import { kratosAuthenticatedPaths }  from './constants'
import { resolverLogMessages }       from './constants'
import { createPayoutRequest }       from '../service/payout-requests'
import { findPayoutRequests }        from '../service/payout-requests'
import { createExpertIfMissing }     from '../service/create-expert'
import { regenerateInviteCode }      from '../service/create-expert'
import { fetchClientRawData }        from '../service/client-raw-data'
import { fetchOwnedProfiles }        from '../service/client-raw-data'
import { joinExpertByCode }          from '../service/join-expert-by-code'
import { setInviteCode }             from '../service/set-invite-code'
import { updateClientPlan }          from '../service/update-client-plan'
import { requireApiTokenAuth }       from '../service/authz'
import { requireExpert }             from '../service/authz'
import { requireOwnedProfile }       from '../service/authz'
import { requireSession }            from '../service/authz'

interface ClientPlanArgs {
  plan: {
    calories?: number | null
    carbohydrates?: number | null
    fats?: number | null
    fiber?: number | null
    proteins?: number | null
    sugar?: number | null
    waterGoalMl?: number | null
  }
  profileDocumentId: string
}

interface RawDataArgs {
  from: string
  profileDocumentId: string
  to: string
}

const isExpertAreaError = (error: unknown): error is GraphQLErrorLike =>
  error instanceof Error && 'extensions' in error

const logAndRethrow = (strapi: Core.Strapi, operation: string, error: unknown): never => {
  if (isExpertAreaError(error) && error.extensions.statusCode < 500) {
    strapi.log.warn(
      `${resolverLogMessages.failedPrefix} op=${operation} code=${error.extensions.code}`
    )
  } else {
    const message = error instanceof Error ? error.message : String(error)

    strapi.log.error(`${resolverLogMessages.failedPrefix} op=${operation} ${message}`)
  }

  throw error
}

const countExpertClients = async (
  strapi: Core.Strapi,
  expertDocumentId: string
): Promise<number> =>
  strapi.documents('api::profile.profile').count({
    filters: {
      expert: {
        documentId: expertDocumentId,
      },
    },
  })

const toExpertMe = async (strapi: Core.Strapi, expert: ExpertRecord) => ({
  clientsCount: await countExpertClients(strapi, expert.documentId),
  displayName: expert.displayName,
  documentId: expert.documentId,
  inviteCode: expert.inviteCode ?? '',
  partnerBalanceMinor: expert.partnerBalanceMinor ?? 0,
  referralCode: expert.referralCode,
})

const expertAreaGraphQLExtension = ({ strapi }: { strapi: Core.Strapi }) => ({
  typeDefs: graphqlTypeDefs,
  resolvers: {
    Query: {
      expertMe: async (_parent: unknown, _args: unknown, context: ExpertAreaContext) => {
        try {
          const { expert } = await requireExpert(strapi, context)

          return await toExpertMe(strapi, expert)
        } catch (error) {
          return logAndRethrow(strapi, 'expertMe', error)
        }
      },
      myPayoutRequests: async (_parent: unknown, _args: unknown, context: ExpertAreaContext) => {
        try {
          const { expert } = await requireExpert(strapi, context)

          return await findPayoutRequests(strapi, expert.documentId)
        } catch (error) {
          return logAndRethrow(strapi, 'myPayoutRequests', error)
        }
      },
      expertClientRawData: async (
        _parent: unknown,
        args: RawDataArgs,
        context: ExpertAreaContext
      ) => {
        try {
          const { expert } = await requireExpert(strapi, context)

          await requireOwnedProfile(strapi, expert.documentId, args.profileDocumentId)

          return await fetchClientRawData(strapi, args.profileDocumentId, {
            from: args.from,
            to: args.to,
          })
        } catch (error) {
          return logAndRethrow(strapi, 'expertClientRawData', error)
        }
      },
      expertClientsRawData: async (
        _parent: unknown,
        args: { from: string; to: string },
        context: ExpertAreaContext
      ) => {
        try {
          const { expert } = await requireExpert(strapi, context)
          const profiles = await fetchOwnedProfiles(strapi, expert.documentId)

          return await Promise.all(
            profiles.map(async (profile) => ({
              goal: profile.goal ?? null,
              name: profile.name ?? null,
              profileDocumentId: profile.documentId,
              rawData: await fetchClientRawData(strapi, profile.documentId, {
                from: args.from,
                to: args.to,
              }),
            }))
          )
        } catch (error) {
          return logAndRethrow(strapi, 'expertClientsRawData', error)
        }
      },
    },
    Mutation: {
      expertRegisterSelf: async (
        _parent: unknown,
        args: { displayName?: string | null },
        context: ExpertAreaContext
      ) => {
        try {
          const { session } = await requireSession(context)
          const expert = await createExpertIfMissing({
            displayName: args.displayName ?? session.identity.traits?.username ?? null,
            kratosIdentityId: session.identity.id,
            strapi,
          })

          return await toExpertMe(strapi, expert)
        } catch (error) {
          return logAndRethrow(strapi, 'expertRegisterSelf', error)
        }
      },
      expertRegenerateInviteCode: async (
        _parent: unknown,
        _args: unknown,
        context: ExpertAreaContext
      ) => {
        try {
          const { expert } = await requireExpert(strapi, context)
          const updated = await regenerateInviteCode(strapi, expert.documentId)

          return await toExpertMe(strapi, updated)
        } catch (error) {
          return logAndRethrow(strapi, 'expertRegenerateInviteCode', error)
        }
      },
      expertSetInviteCode: async (
        _parent: unknown,
        args: { code: string },
        context: ExpertAreaContext
      ) => {
        try {
          const { expert } = await requireExpert(strapi, context)
          const updated = await setInviteCode(strapi, expert.documentId, args.code)

          return await toExpertMe(strapi, updated)
        } catch (error) {
          return logAndRethrow(strapi, 'expertSetInviteCode', error)
        }
      },
      joinExpertByCode: async (
        _parent: unknown,
        args: { code: string; profileDocumentId: string },
        context: ExpertAreaContext
      ) => {
        try {
          requireApiTokenAuth(context)

          return await joinExpertByCode({
            code: args.code,
            profileDocumentId: args.profileDocumentId,
            strapi,
          })
        } catch (error) {
          return logAndRethrow(strapi, 'joinExpertByCode', error)
        }
      },
      createPayoutRequest: async (
        _parent: unknown,
        args: { amountMinor: number; details: string },
        context: ExpertAreaContext
      ) => {
        try {
          const { expert } = await requireExpert(strapi, context)

          return await createPayoutRequest({
            amountMinor: args.amountMinor,
            details: args.details,
            expertDocumentId: expert.documentId,
            strapi,
          })
        } catch (error) {
          return logAndRethrow(strapi, 'createPayoutRequest', error)
        }
      },
      updateClientPlan: async (
        _parent: unknown,
        args: ClientPlanArgs,
        context: ExpertAreaContext
      ) => {
        try {
          const { expert } = await requireExpert(strapi, context)

          await requireOwnedProfile(strapi, expert.documentId, args.profileDocumentId)
          await updateClientPlan(strapi, args.profileDocumentId, args.plan)

          const now = new Date()

          return await fetchClientRawData(strapi, args.profileDocumentId, {
            from: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
            to: now.toISOString(),
          })
        } catch (error) {
          return logAndRethrow(strapi, 'updateClientPlan', error)
        }
      },
    },
  },
  resolversConfig: {
    ...Object.fromEntries(kratosAuthenticatedPaths.map((path) => [path, { auth: false }])),
    // The mobile app calls this with the static API token: let Strapi's
    // api-token strategy authenticate it (mirrors Mutation.analyze).
    'Mutation.joinExpertByCode': { auth: true },
  },
})

export default expertAreaGraphQLExtension
