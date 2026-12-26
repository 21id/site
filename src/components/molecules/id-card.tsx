import { RotateCw } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import { useI18n } from '@/lib/i18n'
import { buttonClass } from '../atoms/button'

const face = (name: 'front' | 'back', alt: string, eager: boolean) => (
  <img src={`/card/${name}.webp`} srcSet={`/card/${name}-sm.webp 760w, /card/${name}.webp 1400w`}
    sizes="(min-width: 1024px) 560px, 92vw" width={1400} height={883} alt={alt} draggable={false}
    fetchPriority={eager ? 'high' : 'low'} />
)

export function IdCard() {
  const { t } = useI18n()
  const [flipped, setFlipped] = useState(false)
  const tilt = useRef<HTMLDivElement>(null)

  function move(event: PointerEvent<HTMLDivElement>) {
    const node = tilt.current
    if (!node || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    node.style.setProperty('--rx', `${(0.5 - y) * 14}deg`)
    node.style.setProperty('--ry', `${(x - 0.5) * 18}deg`)
    node.style.setProperty('--gx', `${x * 100}%`)
    node.style.setProperty('--gy', `${y * 100}%`)
  }
  function leave() {
    for (const name of ['--rx', '--ry', '--gx', '--gy']) tilt.current?.style.removeProperty(name)
  }

  return (
    <figure className="flex w-full max-w-[35rem] flex-col items-center gap-4">
      <div className="id-card w-full" onPointerMove={move} onPointerLeave={leave}>
        <div ref={tilt} className="id-card-tilt">
          {/* The visible button below is the keyboard control; this is the pointer shortcut. */}
          <div className="id-card-flip relative cursor-pointer" data-flipped={flipped} onClick={() => setFlipped(v => !v)}>
            <div className="id-card-face" aria-hidden={flipped}>{face('front', t('card.front'), true)}</div>
            <div className="id-card-face id-card-back" aria-hidden={!flipped}>{face('back', t('card.back'), false)}</div>
          </div>
        </div>
      </div>
      <button type="button" className={buttonClass('secondary')} aria-pressed={flipped} onClick={() => setFlipped(v => !v)}>
        <RotateCw aria-hidden className="size-4" />{t('card.flip')}
      </button>
      <figcaption className="text-center text-xs text-muted">{t('card.sample')}<span className="pointer-coarse:hidden"> · {t('card.hint')}</span></figcaption>
    </figure>
  )
}
