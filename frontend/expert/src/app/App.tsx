import type { ReactElement } from 'react'

import { Navigate }          from 'react-router-dom'
import { Route }             from 'react-router-dom'
import { Routes }            from 'react-router-dom'

import { ClientReportScreen } from '@/screens/client-report/client-report-screen'
import { ReportPreview }      from '@/screens/client-report/report-preview'
import { ClientsScreen }      from '@/screens/clients/clients-screen'
import { EarningsScreen }     from '@/screens/earnings/earnings-screen'
import { InviteScreen }       from '@/screens/invite/invite-screen'
import { AuthScreen }         from '@/screens/auth/auth-screen'
import { LandingScreen }      from '@/screens/landing/landing-screen'
import { Spinner }            from '@/ui/components'

import { AppLayout }          from './layout'
import { useAuth }            from './auth-context'

const RequireAuth = ({ children }: { children: ReactElement }) => {
  const { expert, initializing } = useAuth()

  if (initializing) {
    return <Spinner />
  }

  if (!expert) {
    return <Navigate replace to="/auth" />
  }

  return children
}

export const App = () => {
  const { expert, initializing } = useAuth()

  return (
    <Routes>
      {import.meta.env.DEV ? <Route element={<ReportPreview />} path="/preview" /> : null}
      {import.meta.env.DEV ? <Route element={<AuthScreen />} path="/auth-preview" /> : null}
      <Route element={<LandingScreen />} path="/" />
      <Route
        element={initializing ? <Spinner /> : expert ? <Navigate replace to="/clients" /> : <AuthScreen />}
        path="/auth"
      />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route element={<ClientsScreen />} path="/clients" />
        <Route element={<ClientReportScreen />} path="/clients/:profileDocumentId" />
        <Route element={<InviteScreen />} path="/invite" />
        <Route element={<EarningsScreen />} path="/earnings" />
      </Route>
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  )
}
