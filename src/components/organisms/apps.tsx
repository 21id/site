import { ArrowRight, BadgeCheck, Plus, Rocket, Search, SquarePlus } from 'lucide-react'
import { useState } from 'react'
import { fetchApps, type PublicApp } from '@/lib/apps'
import { useI18n } from '@/lib/i18n'
import { links } from '@/lib/links'
import { useRemote } from '@/lib/remote'
import { cn } from '@/lib/utils'
import { buttonClass, ButtonLink } from '../atoms/button'
import { SectionHeading } from '../atoms/heading'
import { Reveal } from '../atoms/reveal'
import { AppCard } from '../molecules/app-card'

const panel = 'flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface px-6 py-10 text-center'

function Empty() {
  const { t } = useI18n()
  const steps = [[SquarePlus, t('apps.step1'), '21id init my-app'], [Rocket, t('apps.step2'), '21id deploy'], [BadgeCheck, t('apps.step3'), t('apps.step3.text')]] as const
  return (
    <div className="flex flex-col items-center gap-6 rounded-2xl border border-line bg-surface p-5 text-center sm:p-8">
      <div>
        <h3 className="text-2xl font-extrabold text-balance">{t('apps.empty.title')}</h3>
        <p className="mx-auto mt-2 max-w-xl text-muted">{t('apps.empty.text')}</p>
      </div>
      <ol className="grid w-full gap-3 text-left md:grid-cols-3">
        {steps.map(([Icon, title, detail], index) => (
          <li key={title} className="step-lit flex items-center gap-3 rounded-xl border border-line bg-raised p-4" style={{ animationDelay: `${index * 1.2}s` }}>
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"><Icon aria-hidden className="size-5" strokeWidth={1.75} /></span>
            <span className="min-w-0">
              <span className="block font-extrabold">{index + 1}. {title}</span>
              <span className="block font-mono text-sm break-words text-muted">{detail}</span>
            </span>
          </li>
        ))}
      </ol>
      <ButtonLink magnetic href="#start">{t('nav.developers')}</ButtonLink>
    </div>
  )
}

function Directory({ apps }: { apps: PublicApp[] }) {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const categories = [...new Set(apps.flatMap(app => app.category ?? []))]
  const needle = query.trim().toLocaleLowerCase()
  const shown = apps.filter(app => (!category || app.category === category) && [app.name, app.description, app.author].some(v => v?.toLocaleLowerCase().includes(needle)))
  // One to three apps are shown large, with no search to look through.
  if (apps.length <= 3) return (
    <ul className={cn('grid gap-4 md:grid-cols-2', apps.length > 1 && 'lg:grid-cols-3')}>
      {apps.map(app => <li key={app.slug} className="min-w-0"><AppCard app={app} large /></li>)}
      {apps.length < 3 && (
        <li className="min-w-0">
          <a href="#start" className="group flex h-full min-h-40 flex-col items-start justify-between gap-4 rounded-xl border-2 border-dashed border-accent-line p-6 transition-colors hover:bg-accent-soft">
            <Plus aria-hidden className="size-8 text-accent-text transition-transform duration-300 group-hover:rotate-90" strokeWidth={1.75} />
            <span className="text-xl font-extrabold text-balance">{t('apps.yours')}</span>
          </a>
        </li>
      )}
    </ul>
  )
  // A featured row only makes sense when there is more than it to show.
  const featured = !needle && !category && apps.length > 3 ? apps.slice(0, 3) : []
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-72">
          <span className="sr-only">{t('apps.search')}</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t('apps.search')} className="h-11 w-full rounded-lg border border-line bg-surface pr-3 pl-9 text-sm" />
        </label>
        {categories.length > 0 && [null, ...categories].map(name => (
          <button key={name ?? ''} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}
            className={cn('h-9 rounded-full border px-3.5 text-sm font-semibold transition-colors', category === name ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface')}>
            {name ?? t('apps.all')}
          </button>
        ))}
      </div>
      {featured.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold text-muted">{t('apps.featured')}</h3>
          <ul className="grid gap-3 md:grid-cols-3">{featured.map((app, i) => <li key={app.slug} className="min-w-0"><Reveal delay={i * 80} className="h-full"><AppCard app={app} large /></Reveal></li>)}</ul>
        </div>
      )}
      {shown.length === 0
        ? <p role="status" className={panel}>{t('apps.none')}</p>
        : <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{shown.slice(featured.length).map(app => <li key={app.slug} className="pop-in min-w-0"><AppCard app={app} /></li>)}</ul>}
    </div>
  )
}

export function Apps() {
  const { t } = useI18n()
  const [state, retry] = useRemote(fetchApps)
  return (
    <section id="apps" aria-labelledby="apps-title" className="mx-auto flex max-w-[75rem] flex-col gap-8 px-4 py-12 sm:px-6 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading id="apps-title" title={t('apps.title')} text={t('apps.text')} />
        <ButtonLink href={links.directory} variant="secondary">{t('apps.directory')}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
      </div>
      {state.status === 'loading' && (
        <div role="status" aria-label={t('apps.loading')} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map(i => <span key={i} className="h-28 animate-pulse rounded-xl border border-line bg-surface" />)}
        </div>
      )}
      {state.status === 'error' && (
        <div role="alert" className={panel}>
          <p className="font-bold">{t('apps.error')}</p>
          <button type="button" className={buttonClass('secondary')} onClick={retry}>{t('apps.retry')}</button>
        </div>
      )}
      {state.status === 'ready' && <Reveal>{state.data.length === 0 ? <Empty /> : <Directory apps={state.data} />}</Reveal>}
    </section>
  )
}
