import { useCallback, useEffect, useState } from 'react'

export type Remote<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T }

/** Loads once (8 s limit) and lets the reader retry. `load` must be stable. */
export function useRemote<T>(load: (signal: AbortSignal) => Promise<T>): [Remote<T>, () => void] {
  const [state, setState] = useState<Remote<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })
    load(AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])).then(
      data => setState({ status: 'ready', data }),
      () => { if (!controller.signal.aborted) setState({ status: 'error' }) },
    )
    return () => controller.abort()
  }, [load, attempt])
  return [state, useCallback(() => setAttempt(n => n + 1), [])]
}
