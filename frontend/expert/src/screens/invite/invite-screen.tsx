import { useState }          from 'react'

import { useAuth }            from '@/app/auth-context'
import { isDemoMode }         from '@/shared/api/data-source'
import { regenerateInviteCode } from '@/shared/api/expert-api'
import { Button }             from '@/ui/components'
import { Card }               from '@/ui/components'
import './invite-screen.css'

export const InviteScreen = () => {
  const { expert, refreshExpert } = useAuth()
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const code = expert?.inviteCode ?? '—'

  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const regenerate = async () => {
    setBusy(true)

    try {
      await regenerateInviteCode()
      await refreshExpert()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="invite">
      <h1 className="page-title">Приглашение подопечных</h1>

      <Card>
        <div className="invite__label">Ваш код приглашения</div>
        <div className="invite__code">{code}</div>
        <p className="invite__hint">
          Передайте код клиенту — он вводит его в мобильном приложении Caily, и профиль
          привязывается к вам. После этого подопечный появится в списке.
        </p>
        <div className="invite__actions">
          <Button onClick={copy}>{copied ? 'Скопировано' : 'Скопировать код'}</Button>
          <Button disabled={busy || isDemoMode} onClick={regenerate} variant="secondary">
            {busy ? 'Обновление…' : 'Сгенерировать новый'}
          </Button>
        </div>
      </Card>

      <Card>
        <div className="invite__label">Как это работает</div>
        <ol className="invite__steps">
          <li>Клиент устанавливает приложение Caily и заводит профиль.</li>
          <li>В настройках вводит ваш код приглашения.</li>
          <li>Профиль привязывается — вы видите его отчёты в разделе «Подопечные».</li>
        </ol>
      </Card>
    </div>
  )
}
