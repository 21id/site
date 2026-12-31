import { Globe, Moon, Sun } from 'lucide-react'
import { useEffect, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { localeNames, locales, store, useI18n } from '@/lib/i18n'
import { reducedMotion } from '@/lib/motion'
import type { Locale } from '@/locales'

export function LanguageSelect() {
  const { locale, setLocale, t } = useI18n()
  return (
    <label className="relative inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold hover:bg-raised">
      <Globe aria-hidden className="size-4 text-muted" />
      <span className="sr-only">{t('nav.language')}</span>
      <span aria-hidden className="uppercase">{locale === 'uz_new' ? 'UZ+' : locale}</span>
      {/* A plain select, invisible over the short code. */}
      <select value={locale} onChange={event => setLocale(event.target.value as Locale)} className="absolute inset-0 w-full cursor-pointer bg-surface opacity-0">
        {locales.map(code => <option key={code} value={code}>{localeNames[code]}</option>)}
      </select>
    </label>
  )
}

export function ThemeToggle() {
  const { t } = useI18n()
  const [dark, setDark] = useState(false)
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), [])
  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement
    const next = !root.classList.contains('dark')
    const apply = () => {
      root.classList.toggle('dark', next)
      root.dataset.theme = next ? 'dark' : 'light'
      store('theme', root.dataset.theme)
      flushSync(() => setDark(next))
    }
    if (reducedMotion() || !document.startViewTransition) return apply()
    // Ripple out from the switch.
    const box = event.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    void document.startViewTransition(apply).ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    ))
  }
  const Icon = dark ? Sun : Moon
  return (
    <button type="button" onClick={toggle} aria-label={t('nav.theme')} aria-pressed={dark} className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-raised">
      <Icon key={String(dark)} aria-hidden className="pop-in size-4" />
    </button>
  )
}
