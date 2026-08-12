import type { ReactNode }      from 'react'

import { createContext }        from 'react'
import { useCallback }          from 'react'
import { useContext }           from 'react'
import { useEffect }            from 'react'
import { useMemo }              from 'react'
import { useState }             from 'react'

import type { Credentials }     from '@/shared/api/auth-gateway'
import type { ExpertMe }        from '@/shared/api/types'

import { loginViaGateway }      from '@/shared/api/auth-gateway'
import { registerViaGateway }   from '@/shared/api/auth-gateway'
import { isDemoMode }           from '@/shared/api/data-source'
import { loadExpertMe }         from '@/shared/api/data-source'
import { registerExpertSelf }   from '@/shared/api/expert-api'
import { clearSessionToken }    from '@/shared/api/session'
import { getSessionToken }      from '@/shared/api/session'
import { setSessionToken }      from '@/shared/api/session'

interface AuthContextValue {
  expert: ExpertMe | null
  initializing: boolean
  login: (credentials: Credentials) => Promise<void>
  logout: () => void
  refreshExpert: () => Promise<void>
  register: (credentials: Credentials) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [expert, setExpert] = useState<ExpertMe | null>(null)
  const [initializing, setInitializing] = useState(true)

  const refreshExpert = useCallback(async () => {
    const me = await loadExpertMe()

    setExpert(me)
  }, [])

  useEffect(() => {
    if (isDemoMode) {
      // Demo build: show the auth screen. The discreet demo button under the
      // form enters the cabinet with stage demo data (see auth-screen.tsx).
      setInitializing(false)

      return
    }

    const token = getSessionToken()

    if (!token) {
      setInitializing(false)

      return
    }

    loadExpertMe()
      .then(setExpert)
      .catch(() => {
        clearSessionToken()
      })
      .finally(() => setInitializing(false))
  }, [])

  const login = useCallback(async (credentials: Credentials) => {
    if (isDemoMode) {
      setExpert(await loadExpertMe())

      return
    }

    const token = await loginViaGateway(credentials)

    setSessionToken(token)

    const me = await loadExpertMe()

    // First login from an account that registered on another device: make
    // sure an expert row exists.
    setExpert(me ?? (await registerExpertSelf(credentials.username)))
  }, [])

  const register = useCallback(async (credentials: Credentials) => {
    if (isDemoMode) {
      setExpert(await loadExpertMe())

      return
    }

    const token = await registerViaGateway(credentials)

    setSessionToken(token)
    setExpert(await registerExpertSelf(credentials.username))
  }, [])

  const logout = useCallback(() => {
    clearSessionToken()
    setExpert(null)
  }, [])

  const value = useMemo(
    () => ({ expert, initializing, login, logout, refreshExpert, register }),
    [expert, initializing, login, logout, refreshExpert, register]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
