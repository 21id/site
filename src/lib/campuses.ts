/** GET /api/public/campuses of the 21ID portal. `participants` is School 21's count; `students` are 21ID users, null when fewer than 10. */
export type Counts = { participants: number | null; students: number | null; new_30d: number | null; apps: number; communities: number; tribes: number }
export type Campus = Counts & { slug: string; code: string | null; city: Record<'en' | 'ru' | 'uz' | 'uz_new' | 'tg', string>; country: string | null }
export type Campuses = { items: Campus[]; totals: Counts; updated_at: string }

export const campusesUrl: string = import.meta.env.VITE_CAMPUSES_URL ?? 'https://app.21id.uz/api/public/campuses'

export async function fetchCampuses(signal?: AbortSignal): Promise<Campuses> {
  const response = await fetch(campusesUrl, { signal, credentials: 'omit' })
  if (!response.ok) throw new Error(`campuses: ${response.status}`)
  const body = await response.json() as Campuses | null
  if (!Array.isArray(body?.items) || !body.totals) throw new Error('campuses: unexpected response')
  return body
}

// The API sends English country names; the browser translates them from the ISO code.
const regions: Record<string, string> = { Uzbekistan: 'UZ', Russia: 'RU', Belarus: 'BY', Kyrgyzstan: 'KG', Tajikistan: 'TJ', China: 'CN' }
export function countryName(country: string | null, lang: string): string {
  const code = country ? regions[country] : undefined
  if (!code) return country ?? ''
  return new Intl.DisplayNames([lang, 'ru'], { type: 'region' }).of(code) ?? country!
}

/** `moscow-rudn` -> `RUDN`: tells campuses of one city apart. */
export function campusTag({ slug, city }: Campus): string {
  const base = city.en.toLowerCase().replace(/\s+/g, '-')
  return slug.startsWith(`${base}-`) ? slug.slice(base.length + 1).toUpperCase() : ''
}

/** Uzbekistan first, then by size. */
export const campusOrder = (a: Campus, b: Campus) =>
  Number(b.country === 'Uzbekistan') - Number(a.country === 'Uzbekistan') || (b.participants ?? -1) - (a.participants ?? -1) || (b.students ?? -1) - (a.students ?? -1)

/** The emblem file is per city. */
export const emblem = (city: string) => `/emblems/${city.toLowerCase().replace(/\s+/g, '-')}.webp`
