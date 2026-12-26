import { AppWindow, IdCard, ScanQrCode, UserRound } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { reducedMotion, useSeen } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { StoryScreen } from '../molecules/story-screen'

const DeviceMockup = lazy(() => import('../media/device-mockup').then(module => ({ default: module.DeviceMockup })))
const steps = [['card', IdCard], ['scan', ScanQrCode], ['profile', UserRound], ['app', AppWindow]] as const

/** card -> scan -> profile -> app: the text scrolls, the phone stays and changes. */
export function Story() {
  const { t } = useI18n()
  const [active, setActive] = useState(0)
  const [ref, near] = useSeen<HTMLElement>('400px')
  const track = useRef<HTMLDivElement>(null)

  // The stage is sticky; how far the track has scrolled picks the step.
  const span = () => track.current!.offsetHeight - (track.current!.firstElementChild as HTMLElement).offsetHeight
  useEffect(() => {
    const update = () => {
      const progress = (64 - track.current!.getBoundingClientRect().top) / (span() || 1)
      setActive(Math.max(0, Math.min(steps.length - 1, Math.floor(progress * steps.length))))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])
  const go = (index: number) => scrollTo({ top: track.current!.getBoundingClientRect().top + scrollY - 64 + ((index + 0.5) / steps.length) * span(), behavior: reducedMotion() ? 'auto' : 'smooth' })

  return (
    <section ref={ref} id="how" aria-labelledby="story-title" className="border-y border-line bg-raised">
      <div ref={track} className="mx-auto h-[280svh] max-w-[75rem] px-4 sm:px-6">
        <div className="sticky top-16 grid h-[calc(100svh-4rem)] content-center items-center gap-3 md:grid-cols-2 md:gap-12">
          <div className="flex justify-center md:order-2">
            <div role="img" aria-label={t('phone.label')} className="portal-phone w-[min(20svh,13rem)] md:w-[min(40svh,20rem)]" style={{ minHeight: 'min(40svh, 40rem)' }}>
              {near && <Suspense fallback={null}>
                <div inert><DeviceMockup device="phone" controls={false} screens={{ phone: <StoryScreen step={active} /> }} /></div>
              </Suspense>}
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-2 md:gap-4">
            <h2 id="story-title" className="text-xl font-extrabold tracking-tight text-balance md:text-4xl">{t('story.title')}</h2>
            <ol className="flex flex-col gap-1.5 md:gap-2">
              {steps.map(([id, Icon], index) => (
                <li key={id}>
                  <button type="button" onClick={() => go(index)} aria-current={active === index ? 'step' : undefined}
                    className={cn('flex w-full gap-3 rounded-xl border p-2 text-left transition-[border-color,background-color] duration-300 md:p-4', active === index ? 'border-accent-line bg-surface shadow-lg' : 'border-transparent hover:bg-surface/60')}>
                    <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg transition-colors md:size-11', active === index ? 'bg-accent text-accent-ink' : 'bg-accent-soft text-accent-text')}><Icon aria-hidden className="size-5" strokeWidth={1.75} /></span>
                    <span className="min-w-0 flex-1 self-center">
                      <span className="block text-sm font-extrabold md:text-lg">{t(`story.${id}.title`)}</span>
                      <span className={cn('grid transition-[grid-template-rows,opacity] duration-500', active === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
                        <span className="overflow-hidden"><span className="block pt-1 text-sm leading-relaxed text-muted md:text-base">{t(`story.${id}.text`)}</span></span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
