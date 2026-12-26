import { IdCard } from 'lucide-react'
import { Fragment } from 'react'
import { fetchCampuses } from '@/lib/campuses'
import { useI18n } from '@/lib/i18n'
import { useRemote } from '@/lib/remote'
import { buttonClass } from '../atoms/button'
import { SectionHeading } from '../atoms/heading'
import { Reveal } from '../atoms/reveal'
import { CampusCard } from '../molecules/campus-card'

export function Campuses() {
  const { t } = useI18n()
  const [state, retry] = useRemote(fetchCampuses)
  const items = state.status === 'ready' ? state.data.items : []
  // Two cities are drawn as a pair joined by one ID; more campuses fall into a plain grid.
  const pair = items.length === 2

  return (
    <section id="campuses" aria-labelledby="campuses-title" className="border-t border-line bg-raised">
      <div className="mx-auto flex max-w-[75rem] flex-col gap-6 px-4 py-12 sm:px-6 md:py-20">
        <SectionHeading id="campuses-title" title={t('campus.title')} text={t('campus.text')} />
        {state.status === 'error' ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
            <p className="font-bold">{t('campus.error')}</p>
            <button type="button" className={buttonClass('secondary')} onClick={retry}>{t('apps.retry')}</button>
          </div>
        ) : state.status === 'loading' ? (
          <div role="status" aria-label={t('campus.loading')} className="grid gap-4 lg:grid-cols-2">{[0, 1].map(i => <span key={i} className="h-80 animate-pulse rounded-2xl border border-line bg-surface" />)}</div>
        ) : (
          <Reveal className={pair ? 'campus-pair grid items-stretch lg:grid-cols-[1fr_11rem_1fr]' : 'grid gap-4 md:grid-cols-2 lg:grid-cols-3'}>
            {items.map((campus, i) => (
              <Fragment key={campus.slug}>
                {pair && i === 1 && <Link label={t('campus.link')} />}
                <CampusCard campus={campus} />
              </Fragment>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  )
}

/** The line between the two cities: it draws itself once, when the cards scroll into view. */
function Link({ label }: { label: string }) {
  return (
    <div className="relative flex min-h-20 min-w-0 items-center justify-center lg:min-h-0">
      <span aria-hidden className="campus-line absolute left-1/2 h-full border-l-2 border-dashed border-accent-line lg:top-1/2 lg:left-0 lg:h-0 lg:w-full lg:border-t-2 lg:border-l-0" />
      <p className="relative flex items-center gap-2 rounded-full border border-accent-line bg-accent-soft px-3 py-1.5 text-center text-xs font-bold text-accent-text lg:max-w-28 lg:flex-col lg:rounded-xl lg:py-3">
        <IdCard aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />{label}
      </p>
    </div>
  )
}
