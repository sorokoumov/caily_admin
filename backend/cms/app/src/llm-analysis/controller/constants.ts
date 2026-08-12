export const graphqlResolverConfig = {
  auth: true,
  mutationPath: 'Mutation.analyze',
} as const

export const resolverLogMessages = {
  failedPrefix: 'AI analysis failed:',
} as const
