import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { dictionaries, type Key, type Locale } from '../locales'

export const locales = Object.keys(dictionaries) as Locale[]
export const localeNames: Record<Locale, string> = { en: 'English', ru: 'Русский', uz: 'Oʻzbekcha', uz_new: 'Özbekça (yangi)', tg: 'Тоҷикӣ' }
export const htmlLang: Record<Locale, string> = { en: 'en', ru: 'ru', uz: 'uz', uz_new: 'uz-Latn', tg: 'tg' }

const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale)

function initialLocale(): Locale {
  if (typeof window === 'undefined') return 'en'
  // ?lang= is the shareable address of a translation; a path would collide with profile nicknames.
  const candidates = [new URLSearchParams(location.search).get('lang'), stored('lang'), navigator.language.slice(0, 2)]
  return candidates.find(isLocale) ?? 'en'
}

export function stored(key: string): string | null {
  try { return localStorage.getItem(key) } catch { return null }
}
export function store(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* storage blocked: the choice lasts until reload */ }
}

type I18n = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: Key, values?: Record<string, string>) => string }
const Context = createContext<I18n | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setCurrent] = useState<Locale>(initialLocale)
  const value = useMemo<I18n>(() => ({
    locale,
    setLocale(next) {
      store('lang', next)
      const url = new URL(location.href)
      url.searchParams.set('lang', next)
      history.replaceState(null, '', url)
      setCurrent(next)
    },
    t: (key, values) => dictionaries[locale][key].replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? ''),
  }), [locale])
  useEffect(() => {
    document.documentElement.lang = htmlLang[locale]
    document.title = dictionaries[locale]['meta.title']
    document.querySelector('meta[name="description"]')?.setAttribute('content', dictionaries[locale]['meta.description'])
  }, [locale])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useI18n() {
  const context = useContext(Context)
  if (!context) throw new Error('useI18n needs I18nProvider')
  return context
}
