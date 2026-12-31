import { ArrowRight, Hourglass, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { guide } from '@/lib/links'
import { reducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { buttonClass } from '../atoms/button'
import { SectionHeading } from '../atoms/heading'

const facts = ['start', 'data', 'cron', 'undo', 'domain', 'box'] as const
// Heights of the columns, in blocks: a crest of the wave from the first screen.
const columns = [2, 3, 5, 4, 3, 4, 6, 5, 3, 2]
const always = ['HTML, CSS, JS', 'SQLite', 'KV', 'Secrets']

/** Serverless, shown with the blocks of the first screen: they stand up when a request comes and lie down when it is quiet. */
export function Hosting() {
  const { t, locale } = useI18n()
  return (
    <section id="hosting" aria-labelledby="hosting-title" className="border-y border-line bg-surface">
      <div className="mx-auto flex max-w-[75rem] flex-col gap-8 px-4 py-12 sm:px-6 md:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] lg:gap-14">
          <div className="flex flex-col items-start gap-6">
            <SectionHeading id="hosting-title" title={t('host.title')} text={t('host.text')} />
            <a href={guide(locale, 'mini-apps/hosting')} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-accent-text underline-offset-4 hover:underline">{t('host.docs')}<ArrowRight aria-hidden className="size-4" /></a>
          </div>
          <Server />
        </div>
        <dl className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map(id => (
            <div key={id} className="border-t border-line py-4">
              <dt className="font-extrabold">{t(`host.${id}.title`)}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted text-pretty">{t(`host.${id}.text`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Server() {
  const { t } = useI18n()
  const [state, setState] = useState<'asleep' | 'starting' | 'awake'>('asleep')
  const [visits, setVisits] = useState(0)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  function answer() {
    setState('awake')
    setVisits(n => n + 1)
  }
  // The buttons stay focusable while they wait, so the keyboard keeps its place.
  function send() {
    if (state === 'starting') return
    if (state === 'awake' || reducedMotion()) return answer()
    setState('starting')
    timer.current = window.setTimeout(answer, 900)
  }

  return (
    <figure className="flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-bg p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="min-w-0 break-all text-muted">POST my-app.21app.uz/api/visits</span>
        <span role="status" className={cn('rounded-full border px-3 py-1 font-sans font-bold', state === 'asleep' ? 'border-line text-muted' : 'border-accent-line bg-accent-soft text-accent-text')}>{t(`host.${state}`)}</span>
      </div>
      <div aria-hidden className="server" data-up={state !== 'asleep'}>
        {columns.map((height, x) => (
          <span key={x} className="server-column">
            {Array.from({ length: height }, (_, y) => <i key={y} style={{ '--y': y, '--delay': `${x * 35 + y * 55}ms` } as React.CSSProperties} />)}
          </span>
        ))}
      </div>
      <div>
        <ul className="grid grid-cols-2 gap-1 sm:grid-cols-4">{always.map(name => <li key={name} className="rounded-lg bg-raised px-2 py-2.5 text-center font-mono text-xs font-bold">{name}</li>)}</ul>
        <p className="mt-2 text-xs text-muted">{t('host.always')}</p>
      </div>
      <p className="min-h-5 font-mono text-sm">{visits > 0 && <><span className="text-muted">{state === 'awake' ? '200 ' : 'SQLite '}</span>{`{"visits":${visits}}`}</>}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-disabled={state === 'starting'} onClick={send} className={buttonClass('primary', 'aria-disabled:opacity-60')}><Send aria-hidden className="size-4" strokeWidth={1.75} />{t('host.send')}</button>
        <button type="button" aria-disabled={state !== 'awake'} onClick={() => setState(now => (now === 'awake' ? 'asleep' : now))} className={buttonClass('secondary', 'aria-disabled:opacity-60')}><Hourglass aria-hidden className="size-4" strokeWidth={1.75} />{t('host.wait')}</button>
      </div>
      <figcaption className="text-xs text-muted">{t('host.model')}</figcaption>
    </figure>
  )
}
