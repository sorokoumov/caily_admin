import { authGatewayEndpoint } from './endpoints'
import { executeGraphQL }      from './graphql'

interface SessionPayload {
  sessionToken: string | null
}

const REGISTER_MUTATION = `
  mutation ExpertRegister($input: techAtlsAuthV1RegisterUserByUsernameRequestInput!) {
    registerUserByUsername(input: $input) {
      sessionToken
    }
  }
`

const LOGIN_MUTATION = `
  mutation ExpertLogin($input: techAtlsAuthV1LoginUserByUsernameRequestInput!) {
    loginUserByUsername(input: $input) {
      sessionToken
    }
  }
`

export interface Credentials {
  password: string
  username: string
}

export const registerViaGateway = async ({
  password,
  username,
}: Credentials): Promise<string> => {
  const data = await executeGraphQL<{ registerUserByUsername: SessionPayload }>(
    authGatewayEndpoint,
    REGISTER_MUTATION,
    { input: { password, username } }
  )

  const token = data.registerUserByUsername?.sessionToken

  if (!token) {
    throw new Error('Регистрация не вернула сессию')
  }

  return token
}

export const loginViaGateway = async ({
  password,
  username,
}: Credentials): Promise<string> => {
  const data = await executeGraphQL<{ loginUserByUsername: SessionPayload }>(
    authGatewayEndpoint,
    LOGIN_MUTATION,
    { input: { password, username } }
  )

  const token = data.loginUserByUsername?.sessionToken

  if (!token) {
    throw new Error('Вход не вернул сессию')
  }

  return token
}
