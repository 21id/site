import { useEffect, useState } from 'react'
import { htmlLang, useI18n } from '@/lib/i18n'
import { reducedMotion, useSeen } from '@/lib/motion'

/** Counts from zero when first seen. Assistive tech reads only the final number. */
export function CountUp({ value }: { value: number }) {
  const { locale } = useI18n()
  const [ref, seen] = useSeen<HTMLSpanElement>()
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (reducedMotion()) return setShown(value)
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900)
      setShown(Math.round(value * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [seen, value])
  const format = (n: number) => n.toLocaleString(htmlLang[locale])
  return <span ref={ref} className="tabular-nums"><span aria-hidden>{format(shown)}</span><span className="sr-only">{format(value)}</span></span>
}
