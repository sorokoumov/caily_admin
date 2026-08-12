const SESSION_TOKEN_KEY = 'caily_expert_session_token'

export const getSessionToken = (): string | null =>
  window.localStorage.getItem(SESSION_TOKEN_KEY)

export const setSessionToken = (token: string): void => {
  window.localStorage.setItem(SESSION_TOKEN_KEY, token)
}

export const clearSessionToken = (): void => {
  window.localStorage.removeItem(SESSION_TOKEN_KEY)
}
