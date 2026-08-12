import { useEffect }      from 'react'
import { useRef }         from 'react'
import { useNavigate }    from 'react-router-dom'

import desktopHtml        from './design.html?raw'
import mobileHtml         from './mobile-design.html?raw'
import './design.css'

// The landing is the design's own exported markup (inline styles + design-system
// tokens), rendered verbatim so it matches the mockup pixel-for-pixel. Desktop
// and mobile are separate design exports, toggled by a media query. Only the
// call-to-action links are intercepted to route into the app.
const CTA_PHRASES = [
  'стать экспертом',
  'пригласить клиентов',
  'обсудить партнёрство',
  'получить условия',
  'обсудить запуск',
  'подключить',
  'become an expert',
  'invite clients',
  'discuss partnership',
  'get partnership terms',
  'discuss launch',
  'bring caily',
]

const LANG_KEY = 'caily_lang'

// The landing ships English as its default markup with the Russian variant in
// `data-ru` attributes (same mechanism as getcaily.com). We swap textContent in
// place and remember the choice in localStorage.
const applyLang = (root: HTMLElement, ru: boolean) => {
  root.querySelectorAll<HTMLElement>('[data-ru]').forEach((el) => {
    if (el.dataset.en === undefined) {
      el.dataset.en = el.textContent ?? ''
    }

    el.textContent = ru ? el.dataset.ru ?? '' : el.dataset.en
  })
}

export const LandingScreen = () => {
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    // Apply the remembered language (English is the default markup).
    applyLang(container, localStorage.getItem(LANG_KEY) === 'ru')

    const handleClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest('a, button')

      if (!target) {
        return
      }

      if (target.classList.contains('lang-toggle')) {
        event.preventDefault()
        const ru = localStorage.getItem(LANG_KEY) !== 'ru'
        localStorage.setItem(LANG_KEY, ru ? 'ru' : 'en')
        applyLang(container, ru)
        return
      }

      const text = (target.textContent ?? '').trim().toLowerCase()

      if (CTA_PHRASES.some((phrase) => text.includes(phrase))) {
        event.preventDefault()
        navigate('/auth')
      }
    }

    container.addEventListener('click', handleClick)

    return () => container.removeEventListener('click', handleClick)
  }, [navigate])

  return (
    <div className="landing-import" ref={containerRef}>
      <div className="landing-desktop" dangerouslySetInnerHTML={{ __html: desktopHtml }} />
      <div className="landing-mobile" dangerouslySetInnerHTML={{ __html: mobileHtml }} />
    </div>
  )
}
