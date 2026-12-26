import { Globe, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { localeNames, locales, store, useI18n } from '@/lib/i18n'
import type { Locale } from '@/locales'

export function LanguageSelect() {
  const { locale, setLocale, t } = useI18n()
  return (
    <label className="relative inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius)] border border-line bg-surface pl-3 text-sm font-semibold">
      <Globe aria-hidden className="size-4 text-muted" />
      <span className="sr-only">{t('nav.language')}</span>
      <span aria-hidden className="pr-3 uppercase sm:hidden">{locale === 'uz_new' ? 'UZ+' : locale}</span>
      {/* Invisible over the short code on phones, a plain select from 640px. */}
      <select value={locale} onChange={event => setLocale(event.target.value as Locale)}
        className="absolute inset-0 w-full cursor-pointer bg-surface opacity-0 sm:static sm:min-h-10 sm:w-auto sm:bg-transparent sm:pr-2 sm:opacity-100">
        {locales.map(code => <option key={code} value={code}>{localeNames[code]}</option>)}
      </select>
    </label>
  )
}

export function ThemeToggle() {
  const { t } = useI18n()
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  function toggle() {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    store('theme', next ? 'dark' : 'light')
    setDark(next)
  }
  const Icon = dark ? Sun : Moon
  return (
    <button type="button" onClick={toggle} aria-label={t('nav.theme')} aria-pressed={dark}
      className="inline-flex size-11 items-center justify-center rounded-[var(--radius)] border border-line bg-surface">
      <Icon aria-hidden className="size-4" />
    </button>
  )
}
