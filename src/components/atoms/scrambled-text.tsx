import { useEffect, useState } from 'react'
import { reducedMotion, useSeen } from '@/lib/motion'

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+'
const glyph = () => glyphs[Math.floor(Math.random() * glyphs.length)]

/** Settles letter by letter when first seen. Needs a monospaced font, or the width jumps. */
export function ScrambledText({ text }: { text: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>()
  const [settled, setSettled] = useState(() => (reducedMotion() ? text.length : 0))
  useEffect(() => {
    if (!seen || settled >= text.length) return
    const timer = setTimeout(() => setSettled(count => count + 1), 60)
    return () => clearTimeout(timer)
  }, [seen, settled, text])
  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{text.slice(0, settled)}{[...text.slice(settled)].map(glyph)}</span>
    </span>
  )
}
