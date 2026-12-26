/** GET /api/public/mini-apps of the 21ID portal. `category` is shown as a filter when the portal sends it. */
export type PublicApp = { slug: string; name: string; icon_url: string | null; description: string; url: string; author: string | null; category?: string | null }

export const appsUrl: string = import.meta.env.VITE_APPS_URL ?? 'https://app.21id.uz/api/public/mini-apps'

export async function fetchApps(signal?: AbortSignal): Promise<PublicApp[]> {
  const response = await fetch(appsUrl, { signal, credentials: 'omit' })
  if (!response.ok) throw new Error(`apps: ${response.status}`)
  const body: unknown = await response.json()
  const items = (body as { items?: unknown } | null)?.items
  if (!Array.isArray(items)) throw new Error('apps: unexpected response')
  // Links go to the page as they are, so only https is allowed through.
  return (items as PublicApp[]).filter(app => app.url?.startsWith('https://'))
}
