export interface GraphQLError {
  extensions?: {
    code?: string
    statusCode?: number
  }
  message: string
}

export class GraphQLRequestError extends Error {
  public readonly code: string | null
  public readonly statusCode: number | null

  constructor(errors: GraphQLError[]) {
    const first = errors[0]

    super(first?.message ?? 'GraphQL request failed')
    this.name = 'GraphQLRequestError'
    this.code = first?.extensions?.code ?? null
    this.statusCode = first?.extensions?.statusCode ?? null
  }
}

export interface GraphQLResponse<TData> {
  data?: TData
  errors?: GraphQLError[]
}

export const executeGraphQL = async <TData>(
  endpoint: string,
  query: string,
  variables: Record<string, unknown>,
  headers: Record<string, string> = {}
): Promise<TData> => {
  const response = await fetch(endpoint, {
    body: JSON.stringify({ query, variables }),
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    method: 'POST',
  })

  const payload = (await response.json()) as GraphQLResponse<TData>

  if (payload.errors && payload.errors.length > 0) {
    throw new GraphQLRequestError(payload.errors)
  }

  if (!payload.data) {
    throw new Error('GraphQL response contained no data')
  }

  return payload.data
}
