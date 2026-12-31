import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { installs } from '@/lib/install'
import { guide, links } from '@/lib/links'
import { useSeen } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { ButtonLink } from '../atoms/button'
import { CopyButton } from '../atoms/copy'
import { SectionHeading } from '../atoms/heading'
import { Terminal } from '../molecules/terminal'

/** The page of the app `21id init` creates, with its visit counter kept in this tab. */
function LaunchDemo({ running, live }: { running: boolean; live: boolean }) {
  const { t } = useI18n()
  const [visits, setVisits] = useState(0)
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
      <figcaption className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-xs text-muted">
        <span aria-hidden className={cn('size-2 rounded-full transition-colors', running ? 'bg-(--id21-ok)' : 'bg-line')} />
        <span className="truncate font-mono">{live ? 'my-app.21app.uz' : 'localhost:4321'}</span>
        {!live && <span className="ml-auto truncate">{t('dev.demo')}</span>}
      </figcaption>
      <div className="grid place-items-center p-4 text-center">
        {running ? (
          <div className="pop-in flex flex-col items-center gap-3">
            <p className="text-xl font-extrabold">{t('phone.hello')}</p>
            <button type="button" onClick={() => setVisits(n => n + 1)} className="h-11 rounded-lg bg-accent px-5 text-sm font-bold text-accent-ink transition-[scale] active:scale-95">{t('phone.count')}</button>
            <p role="status" className="font-mono text-sm text-muted">{visits > 0 && t('phone.visits', { n: String(visits) })}&nbsp;</p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-3">
            <span aria-hidden className="h-6 w-40 animate-pulse rounded-lg bg-raised" />
            <span aria-hidden className="h-11 w-36 animate-pulse rounded-lg bg-raised" />
            <p className="font-mono text-sm text-muted">{t('dev.waiting')}</p>
          </div>
        )}
      </div>
    </figure>
  )
}

function Install() {
  const { t } = useI18n()
  const [chosen, setChosen] = useState(installs[0])
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
      <figcaption className="flex items-center justify-between gap-2 border-b border-line py-1 pr-1.5 pl-4 text-xs font-bold">
        {installs.length === 1 ? t('dev.install') : (
          <span role="group" aria-label={t('dev.install')} className="-ml-2.5 flex flex-wrap">
            {installs.map(way => <button key={way.name} type="button" aria-pressed={way === chosen} onClick={() => setChosen(way)} className={cn('min-h-9 rounded-lg px-2.5', way === chosen ? 'bg-accent-soft text-accent-text' : 'text-muted')}>{way.name}</button>)}
          </span>
        )}
        <CopyButton text={chosen.commands} />
      </figcaption>
      <pre tabIndex={0} aria-label={t('dev.install')} className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed -outline-offset-2!"><code>{chosen.commands}</code></pre>
    </figure>
  )
}

export function Start() {
  const { t, locale } = useI18n()
  const [ref, seen] = useSeen<HTMLDivElement>('-120px')
  const [done, setDone] = useState(0)
  return (
    <section id="start" aria-labelledby="start-title" className="mx-auto grid max-w-[75rem] items-start gap-8 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-6">
        <SectionHeading id="start-title" title={t('dev.title')} text={t('dev.text')} />
        <Install />
        <div className="flex flex-wrap gap-2">
          <ButtonLink magnetic href={guide(locale, 'mini-apps/quickstart')}>{t('dev.quickstart')}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
          <ButtonLink variant="secondary" href={links.portal}>{t('dev.register')}<ArrowUpRight aria-hidden className="size-4" /></ButtonLink>
        </div>
        <LaunchDemo running={done >= 2} live={done >= 5} />
      </div>
      <div ref={ref} className="min-w-0"><Terminal start={seen} onStep={setDone} /></div>
    </section>
  )
}
