import { useCallback, useEffect, useState } from 'react'

/** GET /api/public/mini-apps of the 21ID portal. */
export type PublicApp = { slug: string; name: string; icon_url: string | null; description: string; url: string; author: string | null }

export const appsUrl: string = import.meta.env.VITE_APPS_URL ?? 'https://app.21id.uz/api/public/mini-apps'

export type AppsState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; items: PublicApp[] }

export async function fetchApps(signal?: AbortSignal): Promise<PublicApp[]> {
  const response = await fetch(appsUrl, { signal, credentials: 'omit' })
  if (!response.ok) throw new Error(`apps: ${response.status}`)
  const body: unknown = await response.json()
  const items = (body as { items?: unknown } | null)?.items
  if (!Array.isArray(items)) throw new Error('apps: unexpected response')
  // Links go to the page as they are, so only https is allowed through.
  return (items as PublicApp[]).filter(app => app.url?.startsWith('https://'))
}

export function useApps(): [AppsState, () => void] {
  const [state, setState] = useState<AppsState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })
    fetchApps(AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])).then(
      items => setState({ status: 'ready', items }),
      () => { if (!controller.signal.aborted) setState({ status: 'error' }) },
    )
    return () => controller.abort()
  }, [attempt])
  return [state, useCallback(() => setAttempt(n => n + 1), [])]
}
