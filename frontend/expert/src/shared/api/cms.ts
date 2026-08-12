import { cmsGraphQLEndpoint } from './endpoints'
import { executeGraphQL }     from './graphql'
import { getSessionToken }    from './session'

// Every CMS call from the expert app carries the Kratos session token in the
// X-Session-Token header. The CMS validates it via Kratos whoami and resolves
// the owning expert (see backend/cms/app/src/expert-area/service/authz.ts).
export const executeCmsGraphQL = async <TData>(
  query: string,
  variables: Record<string, unknown> = {}
): Promise<TData> => {
  const token = getSessionToken()
  const headers: Record<string, string> = {}

  if (token) {
    headers['X-Session-Token'] = token
  }

  return executeGraphQL<TData>(cmsGraphQLEndpoint, query, variables, headers)
}
