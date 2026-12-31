/** GET /api/public/campuses of the 21ID portal. `students` are 21ID users; it and `new_30d` are null when fewer than 10. */
export type Counts = { students: number | null; new_30d: number | null; apps: number; communities: number; tribes: number }
export type Campus = Counts & { slug: string; code: string | null; city: Record<'en' | 'ru' | 'uz' | 'uz_new' | 'tg', string> }
export type Campuses = { items: Campus[]; updated_at: string }

const campusesUrl: string = import.meta.env.VITE_CAMPUSES_URL ?? 'https://app.21id.uz/api/public/campuses'

export async function fetchCampuses(signal?: AbortSignal): Promise<Campuses> {
  const response = await fetch(campusesUrl, { signal, credentials: 'omit' })
  if (!response.ok) throw new Error(`campuses: ${response.status}`)
  const body = await response.json() as Campuses | null
  if (!Array.isArray(body?.items)) throw new Error('campuses: unexpected response')
  return body
}

/** The emblem file is per city. */
export const emblem = (city: string) => `/emblems/${city.toLowerCase().replace(/\s+/g, '-')}.webp`
