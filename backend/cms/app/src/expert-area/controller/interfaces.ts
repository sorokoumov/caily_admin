export interface ExpertAreaContext {
  state?: {
    auth?: {
      strategy?: {
        name?: string
      }
    }
    user?: {
      id?: number | string | null
    }
  }
  koaContext?: {
    request?: {
      headers?: Record<string, string | string[] | undefined>
    }
  }
  http?: {
    headers?: Record<string, string | string[] | undefined>
  }
}

export interface GraphQLErrorLike extends Error {
  extensions: {
    code: string
    statusCode: number
  }
}

export interface KratosIdentity {
  id: string
  traits?: {
    username?: string
    email?: string
  }
}

export interface KratosSession {
  id: string
  identity: KratosIdentity
}

export interface ExpertRecord {
  documentId: string
  displayName: string | null
  inviteCode: string | null
  referralCode: string | null
  partnerBalanceMinor: number | null
}
