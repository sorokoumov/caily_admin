import { useState }      from 'react'
import { Link }          from 'react-router-dom'

import { useAuth }        from '@/app/auth-context'
import { isDemoMode }     from '@/shared/api/data-source'
import { authBenefits }   from '@/screens/landing/landing-data'
import { Icon }           from '@/ui/icon'
import './auth-screen.css'

type Mode = 'register' | 'login'

export const AuthScreen = () => {
  const { login, register } = useAuth()
  const [mode, setMode] = useState<Mode>('register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [partnerCode, setPartnerCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const credentials = { password, username: email }

      if (mode === 'register') {
        await register(credentials)
      } else {
        await login(credentials)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Не удалось выполнить вход')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth__card">
        {/* Left — form */}
        <div className="auth__form-col">
          <Link className="auth__brand" to="/">
            <span className="auth__logo">Caily</span>
          </Link>
          <h1 className="auth__title">Добро пожаловать</h1>
          <p className="auth__subtitle">
            Область эксперта и партнёрская программа Caily. Бесплатно для экспертов.
          </p>

          <div className="auth__toggle">
            <button
              className={`auth__toggle-item ${mode === 'register' ? 'auth__toggle-item--active' : ''}`}
              onClick={() => setMode('register')}
              type="button"
            >
              Зарегистрироваться
            </button>
            <button
              className={`auth__toggle-item ${mode === 'login' ? 'auth__toggle-item--active' : ''}`}
              onClick={() => setMode('login')}
              type="button"
            >
              Войти
            </button>
          </div>

          <form className="auth__form" onSubmit={submit}>
            {mode === 'register' ? (
              <label className="auth__field">
                <span className="auth__label">Имя</span>
                <input
                  autoComplete="name"
                  className="auth__input"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Павел Иосько"
                  value={name}
                />
              </label>
            ) : null}

            <label className="auth__field">
              <span className="auth__label">Email</span>
              <input
                autoComplete="username"
                className="auth__input"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="pavel@caily.ru"
                required
                type="email"
                value={email}
              />
            </label>

            <label className="auth__field">
              <span className="auth__label">Пароль</span>
              <input
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                className="auth__input"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>

            {mode === 'register' ? (
              <label className="auth__field">
                <span className="auth__label">
                  Код партнёра <span className="auth__optional">· необязательно</span>
                </span>
                <input
                  className="auth__input"
                  onChange={(event) => setPartnerCode(event.target.value)}
                  placeholder="PASHATEAM"
                  value={partnerCode}
                />
                <span className="auth__hint">
                  Если вас пригласил партнёр, введите его код — или добавьте позже в профиле.
                </span>
              </label>
            ) : null}

            {error ? <div className="auth__error">{error}</div> : null}

            <button className="auth__submit" disabled={submitting} type="submit">
              {submitting
                ? 'Подождите…'
                : mode === 'register'
                  ? 'Создать аккаунт'
                  : 'Войти'}
            </button>
          </form>

          {isDemoMode ? (
            <button
              className="auth__demo-btn"
              onClick={() => login({ password: 'demo', username: 'demo' })}
              type="button"
            >
              демо-доступ
            </button>
          ) : null}
        </div>

        {/* Right — benefits */}
        <div className="auth__benefits-col">
          <h2 className="auth__benefits-title">Что вы получите</h2>
          <div className="auth__benefits">
            {authBenefits.map((benefit) => (
              <div className="auth__benefit" key={benefit.text}>
                <span className="auth__benefit-icon">
                  <Icon color={benefit.color} name={benefit.icon} size={18} />
                </span>
                <span className="auth__benefit-text">{benefit.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
