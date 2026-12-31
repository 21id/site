import { useEffect, useRef, useState, type RefObject } from 'react'

export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** True once the element has come near the viewport. */
export function useSeen<T extends Element>(margin = '0px'): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!ref.current || seen) return
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) setSeen(true) }, { rootMargin: margin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [seen, margin])
  return [ref, seen]
}
