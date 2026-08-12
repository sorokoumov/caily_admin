/**
 * Expert-area operations authenticate via the Kratos session token
 * (X-Session-Token header) checked inside each resolver — Strapi's own
 * permission matrix knows nothing about Kratos, so plugin-level auth is
 * disabled for these paths. joinExpertByCode is the exception: it is called
 * by the mobile app with the static API token and validated explicitly.
 */
export const expertAreaResolverPaths = [
  'Query.expertMe',
  'Query.myPayoutRequests',
  'Query.expertClientRawData',
  'Query.expertClientsRawData',
  'Mutation.expertRegisterSelf',
  'Mutation.expertRegenerateInviteCode',
  'Mutation.expertSetInviteCode',
  'Mutation.joinExpertByCode',
  'Mutation.createPayoutRequest',
  'Mutation.updateClientPlan',
] as const

export const kratosAuthenticatedPaths = expertAreaResolverPaths.filter(
  (path) => path !== 'Mutation.joinExpertByCode'
)

export const resolverLogMessages = {
  failedPrefix: 'Expert area operation failed:',
} as const
