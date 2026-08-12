import { StrictMode }      from 'react'
import { createRoot }      from 'react-dom/client'
import { BrowserRouter }   from 'react-router-dom'

import { App }             from './app/App'
import { AuthProvider }    from './app/auth-context'
import './styles/global.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter basename="/experts">
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)
