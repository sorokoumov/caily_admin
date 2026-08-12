import type { ReactElement }    from 'react'

import { useMemo }              from 'react'
import { useState }             from 'react'

import { useAuth }              from '@/app/auth-context'
import { isDemoMode }           from '@/shared/api/data-source'
import { createPayoutRequest }  from '@/shared/api/expert-api'
import { setInviteCode }        from '@/shared/api/expert-api'
import './earnings-screen.css'

// The referral table is populated with sample data on purpose: the backend
// tracks only the profile→expert link (no referral type, subscription period,
// per-referral reward or status yet), so a realistic preview is shown until
// those fields exist. Everything else on this screen is live.
type RefType = 'client' | 'ward' | 'expert' | 'partner'

interface Referral {
  name: string
  type: RefType
  period: string
  reward: number
  status: 'активен' | 'приостановлен'
}

const REFERRALS: Referral[] = [
  { name: 'Анна Ковалёва',      type: 'ward',    period: 'месяц', reward: 297, status: 'активен' },
  { name: 'Игорь Лебедев',      type: 'client',  period: 'год',   reward: 594, status: 'активен' },
  { name: 'Мария Соколова',     type: 'expert',  period: 'месяц', reward: 297, status: 'активен' },
  { name: 'Павел Морозов',      type: 'partner', period: 'месяц', reward: 297, status: 'активен' },
  { name: 'Дмитрий Волков',     type: 'ward',    period: 'месяц', reward: 297, status: 'активен' },
  { name: 'Екатерина Зайцева',  type: 'client',  period: 'месяц', reward: 297, status: 'активен' },
  { name: 'Наталья Орлова',     type: 'ward',    period: 'год',   reward: 594, status: 'активен' },
  { name: 'Роман Никитин',      type: 'client',  period: 'месяц', reward: 297, status: 'приостановлен' },
  { name: 'Алина Макарова',     type: 'ward',    period: 'месяц', reward: 297, status: 'активен' },
  { name: 'Сергей Попов',       type: 'expert',  period: 'месяц', reward: 297, status: 'активен' },
  { name: 'Кирилл Фомин',       type: 'partner', period: 'год',   reward: 594, status: 'активен' },
  { name: 'Виктор Гусев',       type: 'client',  period: 'месяц', reward: 297, status: 'приостановлен' },
]

const TYPE_META: Record<RefType, { label: string; color: string; bg: string }> = {
  client:  { label: 'Клиент',     color: 'var(--blue-500)',     bg: 'var(--blue-50)' },
  ward:    { label: 'Подопечный', color: 'var(--green-600)',    bg: 'var(--green-50)' },
  expert:  { label: 'Эксперт',    color: 'var(--macro-protein)', bg: 'color-mix(in srgb, var(--macro-protein) 14%, #fff)' },
  partner: { label: 'Партнёр',    color: 'var(--macro-sugar)',   bg: 'color-mix(in srgb, var(--macro-sugar) 14%, #fff)' },
}

const statusMeta = (status: Referral['status']): { color: string; bg: string } =>
  status === 'активен'
    ? { color: 'var(--green-600)', bg: 'var(--green-50)' }
    : { color: 'var(--text-secondary)', bg: 'var(--gray-150)' }

const FILTERS: { value: 'all' | RefType; label: string }[] = [
  { value: 'all',     label: 'Все' },
  { value: 'client',  label: 'Клиенты' },
  { value: 'ward',    label: 'Подопечные' },
  { value: 'expert',  label: 'Эксперты' },
  { value: 'partner', label: 'Партнёры' },
]

const CODE_DESC =
  'Дайте этот код клиенту, подопечному, эксперту или партнёру. Система сама поймёт, ' +
  'кем он вам приходится, по тому, где он его введёт.'
const CODE_NOTE =
  'Вознаграждение начисляется за всех, кто ввёл код — клиентов, подопечных, экспертов и партнёров.'

const formatRubles = (minor: number): string =>
  Math.round(minor / 100).toLocaleString('ru-RU')

const initials = (name: string): string =>
  (name.match(/[\p{L}\p{N}]+/gu) ?? [])
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()

const LightningIcon = (): ReactElement => (
  <svg fill="currentColor" height="18" viewBox="0 0 24 24" width="18">
    <path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13l0-8Z" />
  </svg>
)

const PencilIcon = (): ReactElement => (
  <svg fill="none" height="16" viewBox="0 0 24 24" width="16">
    <path d="M4 20h4L18.5 9.5a2.121 2.121 0 0 0-3-3L5 17v3Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
  </svg>
)

const CopyIcon = (): ReactElement => (
  <svg fill="none" height="17" viewBox="0 0 24 24" width="17">
    <rect height="12" rx="3" stroke="currentColor" strokeWidth="2" width="12" x="8" y="8" />
    <path d="M16 6a3 3 0 0 0-3-3H6.5A3.5 3.5 0 0 0 3 6.5V13a3 3 0 0 0 3 3" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
  </svg>
)

const CheckIcon = ({ size = 17 }: { size?: number }): ReactElement => (
  <svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
    <path d="M5 12.5 10 17.5 19 6.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
  </svg>
)

const CloseIcon = (): ReactElement => (
  <svg fill="none" height="14" viewBox="0 0 24 24" width="14">
    <path d="M4 4l16 16M20 4 4 20" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4" />
  </svg>
)

export const EarningsScreen = (): ReactElement => {
  const { expert, refreshExpert } = useAuth()

  const code = expert?.inviteCode ?? '—'
  const balance = expert?.partnerBalanceMinor ?? 0

  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)
  const [savingCode, setSavingCode] = useState(false)
  const [copied, setCopied] = useState(false)

  const [refFilter, setRefFilter] = useState<'all' | RefType>('all')

  const [modalOpen, setModalOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [account, setAccount] = useState('')
  const [payoutError, setPayoutError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [payoutDone, setPayoutDone] = useState(false)

  const refs = useMemo(
    () => (refFilter === 'all' ? REFERRALS : REFERRALS.filter((r) => r.type === refFilter)),
    [refFilter]
  )

  const startEdit = (): void => {
    setDraft(code === '—' ? '' : code)
    setCodeError(null)
    setEditing(true)
  }

  const saveCode = async (): Promise<void> => {
    setCodeError(null)
    setSavingCode(true)

    try {
      if (isDemoMode) {
        throw new Error('В демо-режиме изменение кода недоступно')
      }

      await setInviteCode(draft)
      await refreshExpert()
      setEditing(false)
    } catch (caught) {
      setCodeError(caught instanceof Error ? caught.message : 'Не удалось сохранить код')
    } finally {
      setSavingCode(false)
    }
  }

  const copyCode = async (): Promise<void> => {
    if (code === '—') return

    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const submitPayout = async (): Promise<void> => {
    setPayoutError(null)
    setSubmitting(true)

    try {
      if (isDemoMode) {
        throw new Error('В демо-режиме заявки на вывод недоступны')
      }

      const details = `Телефон: ${phone.trim()} · Счёт: ${account.trim()}`

      await createPayoutRequest(balance, details)
      setModalOpen(false)
      setPhone('')
      setAccount('')
      setPayoutDone(true)
    } catch (caught) {
      setPayoutError(caught instanceof Error ? caught.message : 'Не удалось создать заявку')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pp">
      <div className="pp__top">
        {/* ---- Мой код ---- */}
        <div>
          <div className="pp__section-title">Мой код</div>
          <div className="pp-code">
            <span className="pp-code__help" title={CODE_NOTE}>?</span>
            <div className="pp-code__head">
              <LightningIcon />
              Ваш код
            </div>
            <p className="pp-code__desc">{CODE_DESC}</p>

            {editing ? (
              <div className="pp-code__box pp-code__box--editing">
                <input
                  autoFocus
                  className="pp-code__input"
                  maxLength={16}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') void saveCode()
                    if (event.key === 'Escape') setEditing(false)
                  }}
                  value={draft}
                />
                <button
                  className="pp-icon-btn pp-icon-btn--dark"
                  disabled={savingCode}
                  onClick={() => void saveCode()}
                  title="Сохранить"
                  type="button"
                >
                  <CheckIcon />
                </button>
              </div>
            ) : (
              <div className="pp-code__box">
                <span className="pp-code__value">{code}</span>
                <div className="pp-code__actions">
                  <button className="pp-icon-btn" onClick={startEdit} title="Изменить код" type="button">
                    <PencilIcon />
                  </button>
                  <button
                    className={`pp-icon-btn ${copied ? 'pp-icon-btn--copied' : ''}`}
                    onClick={() => void copyCode()}
                    title="Скопировать код"
                    type="button"
                  >
                    {copied ? <CheckIcon size={18} /> : <CopyIcon />}
                  </button>
                </div>
              </div>
            )}

            {codeError ? <div className="pp-code__error">{codeError}</div> : null}
          </div>
        </div>

        {/* ---- Заработок ---- */}
        <div>
          <div className="pp__section-title">Заработок</div>
          <div className="pp-earn">
            <div className="pp-earn__label">Доступно к выводу</div>
            <div className="pp-earn__amount">
              {formatRubles(balance)} <span>₽</span>
            </div>
            {payoutDone ? (
              <div className="pp-earn__success">
                <CheckIcon size={16} />
                Запрос создан — деньги придут в течение 3 рабочих дней.
              </div>
            ) : (
              <button className="pp-earn__btn" onClick={() => setModalOpen(true)} type="button">
                Вывести деньги
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ---- Кто пришёл по моим кодам ---- */}
      <div className="pp-refs-title">Кто пришёл по моим кодам</div>
      <div className="pp-filters">
        {FILTERS.map((filter) => (
          <button
            className={`pp-filter ${refFilter === filter.value ? 'pp-filter--active' : ''}`}
            key={filter.value}
            onClick={() => setRefFilter(filter.value)}
            type="button"
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="pp-table">
        <div className="pp-table__head">
          <span>Имя</span>
          <span>Тип</span>
          <span>Код</span>
          <span>Период</span>
          <span>Вознаграждение</span>
          <span>Статус</span>
        </div>
        {refs.length === 0 ? (
          <div className="pp-empty">Пока никто не приходил по этому фильтру.</div>
        ) : (
          refs.map((ref) => {
            const type = TYPE_META[ref.type]
            const status = statusMeta(ref.status)

            return (
              <div className="pp-table__row" key={ref.name}>
                <span className="pp-table__name">
                  <span className="pp-avatar">{initials(ref.name)}</span>
                  <span>{ref.name}</span>
                </span>
                <span>
                  <span className="pp-tag" style={{ background: type.bg, color: type.color }}>
                    {type.label}
                  </span>
                </span>
                <span className="pp-table__code">{code}</span>
                <span className="pp-table__period">{ref.period}</span>
                <span className="pp-table__reward">{ref.reward} ₽</span>
                <span>
                  <span className="pp-tag" style={{ background: status.bg, color: status.color }}>
                    {ref.status}
                  </span>
                </span>
              </div>
            )
          })
        )}
      </div>

      {/* ---- Модалка «Вывести деньги» ---- */}
      {modalOpen ? (
        <div className="pp-modal__overlay" onClick={() => setModalOpen(false)}>
          <div className="pp-modal" onClick={(event) => event.stopPropagation()}>
            <div className="pp-modal__head">
              <h3>Вывести деньги</h3>
              <button className="pp-modal__close" onClick={() => setModalOpen(false)} title="Закрыть" type="button">
                <CloseIcon />
              </button>
            </div>
            <p className="pp-modal__desc">
              Запрос на вывод будет создан. Оставьте контакты, чтобы мы могли с вами связаться и перевести деньги.
            </p>
            <label className="pp-modal__label">Телефон с мессенджером</label>
            <input
              className="pp-modal__input"
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+7 900 000-00-00"
              value={phone}
            />
            <label className="pp-modal__label">Номер расчётного счёта</label>
            <input
              className="pp-modal__input"
              onChange={(event) => setAccount(event.target.value)}
              placeholder="40817810..."
              value={account}
            />
            {payoutError ? <div className="pp-modal__error">{payoutError}</div> : null}
            <button
              className="pp-modal__submit"
              disabled={submitting || !phone.trim() || !account.trim()}
              onClick={() => void submitPayout()}
              type="button"
            >
              {submitting ? 'Отправка…' : 'Отправить запрос'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
