import { Sparkles } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'

const konami = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']

/** The konami code, or five quick clicks on the logo, puts the card into holo mode. */
export function useEasterEgg() {
  const [shown, setShown] = useState(false)
  const clicks = useRef<number[]>([])
  const unlock = useCallback(() => {
    dispatchEvent(new Event('id21:holo'))
    setShown(true)
  }, [])
  useEffect(() => {
    let at = 0
    const press = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      at = key === konami[at] ? at + 1 : key === konami[0] ? 1 : 0
      if (at === konami.length) { at = 0; unlock() }
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [unlock])
  useEffect(() => {
    if (!shown) return
    const timer = setTimeout(() => setShown(false), 4000)
    return () => clearTimeout(timer)
  }, [shown])
  const onLogo = useCallback(() => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter(at => now - at < 2000), now]
    if (clicks.current.length === 5) { clicks.current = []; unlock() }
  }, [unlock])
  return [shown, onLogo] as const
}

export function EggToast({ shown }: { shown: boolean }) {
  const { t } = useI18n()
  return (
    <p role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      {shown && <span className="pop-in flex items-center gap-2 rounded-full border border-accent-line bg-surface px-4 py-2 text-sm font-bold shadow-xl"><Sparkles aria-hidden className="size-4 text-accent-text" />{t('egg.holo')}</span>}
    </p>
  )
}
