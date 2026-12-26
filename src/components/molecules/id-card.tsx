import { RotateCw, ScanQrCode, Smartphone, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useI18n } from '@/lib/i18n'
import { reducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { buttonClass } from '../atoms/button'
import { VerifiedProfile } from './verified-profile'

const face = (name: 'front' | 'back', alt: string, eager: boolean) => (
  <img src={`/card/${name}.webp`} srcSet={`/card/${name}-sm.webp 760w, /card/${name}.webp 1400w`}
    sizes="(min-width: 1024px) 560px, 92vw" width={1400} height={883} alt={alt} draggable={false}
    fetchPriority={eager ? 'high' : 'low'} />
)

type Phase = 'idle' | 'scan' | 'done'
type Orientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> }

export function IdCard() {
  const { t } = useI18n()
  const [flipped, setFlipped] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [holo, setHolo] = useState(0)
  const [gyro, setGyro] = useState<'off' | 'ask' | 'on'>('off')
  const stage = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const aim = (x: number, y: number) => {
    const style = stage.current?.style
    if (!style) return
    style.setProperty('--rx', `${(0.5 - y) * 14}deg`)
    style.setProperty('--ry', `${(x - 0.5) * 18}deg`)
    style.setProperty('--gx', `${x * 100}%`)
    style.setProperty('--gy', `${y * 100}%`)
  }
  const rest = () => { for (const name of ['--rx', '--ry', '--gx', '--gy']) stage.current?.style.removeProperty(name) }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || reducedMotion()) return
    const box = event.currentTarget.getBoundingClientRect()
    aim((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height)
  }

  // Phones: tilt with the gyroscope. iOS asks for permission, which needs a tap.
  useEffect(() => {
    if (typeof DeviceOrientationEvent === 'undefined' || !matchMedia('(pointer: coarse)').matches || reducedMotion()) return
    setGyro((DeviceOrientationEvent as Orientation).requestPermission ? 'ask' : 'on')
  }, [])
  useEffect(() => {
    if (gyro !== 'on') return
    let base: { beta: number; gamma: number } | null = null
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    const tilt = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (beta === null || gamma === null) return
      base ??= { beta, gamma }
      aim(clamp(0.5 + (gamma - base.gamma) / 40), clamp(0.5 + (beta - base.beta) / 40))
    }
    addEventListener('deviceorientation', tilt)
    return () => removeEventListener('deviceorientation', tilt)
  }, [gyro])
  const allowMotion = () => void (DeviceOrientationEvent as Orientation).requestPermission?.().then(answer => setGyro(answer === 'granted' ? 'on' : 'off'), () => setGyro('off'))

  useEffect(() => {
    const egg = () => setHolo(n => n + 1)
    addEventListener('id21:holo', egg)
    return () => { removeEventListener('id21:holo', egg); timers.current.forEach(clearTimeout) }
  }, [])

  function clear() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  function scan() {
    clear()
    setFlipped(true)
    rest()
    if (reducedMotion()) return setPhase('done')
    setPhase('idle')
    timers.current = [window.setTimeout(() => setPhase('scan'), 650), window.setTimeout(() => setPhase('done'), 2400)]
  }
  function reset(side: boolean) {
    clear()
    setPhase('idle')
    setFlipped(side)
  }

  return (
    <figure className="flex w-full max-w-[35rem] flex-col items-center gap-3">
      <div ref={stage} className="relative isolate w-full" onPointerMove={move} onPointerLeave={rest}>
        <div aria-hidden className="card-glow" />
        <div className="id-card">
          <div className="id-card-tilt">
            <div key={holo} className={holo ? 'barrel' : undefined}>
              {/* The visible buttons below are the keyboard controls; this is the pointer shortcut. */}
              <div className="id-card-flip cursor-pointer" data-flipped={flipped} onClick={() => reset(!flipped)}>
                <div className="id-card-face" aria-hidden={flipped}>{face('front', t('card.front'), true)}{holo > 0 && <span className="card-holo" />}</div>
                <div className="id-card-face id-card-back" aria-hidden={!flipped}>
                  {face('back', t('card.back'), false)}
                  {phase === 'scan' && <span className="qr-frame" />}
                  {holo > 0 && <span className="card-holo" />}
                </div>
              </div>
            </div>
          </div>
        </div>
        <p role="status" className="sr-only">{phase === 'scan' ? t('card.scanning') : phase === 'done' ? `${t('card.verified')}: studenol, ${t('city.tashkent')}` : ''}</p>
        {phase === 'done' && <VerifiedProfile className="pop-in absolute inset-0" />}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {phase === 'done'
          ? <button type="button" className={buttonClass('secondary')} onClick={() => reset(false)}><Undo2 aria-hidden className="size-4" />{t('card.close')}</button>
          : <button type="button" className={buttonClass('secondary', 'border-accent-line bg-accent-soft text-accent-text')} onClick={scan}><ScanQrCode aria-hidden className="size-4" />{t('card.scan')}</button>}
        <button type="button" className={buttonClass('secondary')} aria-pressed={flipped} onClick={() => reset(!flipped)}>
          <RotateCw aria-hidden className={cn('size-4 transition-transform duration-500', flipped && 'rotate-180')} />{t('card.flip')}
        </button>
        {gyro === 'ask' && <button type="button" className={buttonClass('secondary')} onClick={allowMotion}><Smartphone aria-hidden className="size-4" />{t('card.motion')}</button>}
      </div>
      <figcaption className="text-center text-xs text-muted">{t('card.sample')}</figcaption>
    </figure>
  )
}
