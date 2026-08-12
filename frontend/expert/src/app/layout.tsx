import { NavLink }    from 'react-router-dom'
import { Outlet }     from 'react-router-dom'

import { useAuth }    from './auth-context'
import './layout.css'

const initials = (name: string | null | undefined): string => {
  const words = (name ?? 'Тренер').match(/[\p{L}\p{N}]+/gu) ?? ['Т']

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
}

export const AppLayout = () => {
  const { expert, logout } = useAuth()

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="topbar__brand">
            <span className="topbar__logo">Caily</span>
            <span className="topbar__tag">EXPERT</span>
          </div>

          <nav className="topbar__nav">
            <NavLink
              className={({ isActive }) => `navpill ${isActive ? 'navpill--active' : ''}`}
              to="/clients"
            >
              <span className="navpill__icon">💬</span>
              Подопечные
              {typeof expert?.clientsCount === 'number' ? (
                <span className="navpill__count">{expert.clientsCount}</span>
              ) : null}
            </NavLink>
            <NavLink
              className={({ isActive }) => `navpill ${isActive ? 'navpill--active' : ''}`}
              to="/earnings"
            >
              <span className="navpill__icon">⚡</span>
              Партнёрская программа
            </NavLink>
          </nav>

          <div className="topbar__account">
            <span className="topbar__avatar">{initials(expert?.displayName)}</span>
            <span className="topbar__name">{expert?.displayName ?? 'Эксперт'}</span>
            <button className="topbar__logout" onClick={logout} title="Выйти" type="button">
              ⏻
            </button>
          </div>
        </div>
      </header>
      <main className="app__main">
        <Outlet />
      </main>
    </div>
  )
}
