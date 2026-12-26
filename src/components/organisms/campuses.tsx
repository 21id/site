import { Building2, GraduationCap, IdCard, Search, Users } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { campusOrder, fetchCampuses } from '@/lib/campuses'
import { cities } from '@/lib/cities'
import { useI18n } from '@/lib/i18n'
import { useSeen } from '@/lib/motion'
import { useRemote } from '@/lib/remote'
import { buttonClass } from '../atoms/button'
import { CountUp } from '../atoms/count-up'
import { SectionHeading } from '../atoms/heading'
import { Reveal } from '../atoms/reveal'
import { CampusCard } from '../molecules/campus-card'

const CampusGlobe = lazy(() => import('../molecules/campus-globe'))

export function Campuses() {
  const { locale, t } = useI18n()
  const [state, retry] = useRemote(fetchCampuses)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [ref, near] = useSeen<HTMLDivElement>('300px')
  const items = state.status === 'ready' ? [...state.data.items].sort(campusOrder) : []
  const needle = query.trim().toLocaleLowerCase()
  const shown = items.filter(c => [c.code, c.slug, c.country, ...Object.values(c.city)].some(v => v?.toLocaleLowerCase().includes(needle)))
  // One marker per city. Without numbers the globe still shows where the campuses are.
  const places = new Map(state.status === 'ready' ? items.map(c => [c.city.en, c.city[locale]]) : Object.keys(cities).map(name => [name, name]))
  const people = new Map<string, number>()
  for (const c of items) people.set(c.city.en, (people.get(c.city.en) ?? 0) + (c.participants ?? 0))
  const largest = Math.max(1, ...people.values())
  const markers = [...places].flatMap(([id, title]) => (cities[id] ? [{
    id, title, lat: cities[id][0], lng: cities[id][1], active: hovered === id,
    size: 7 + Math.round(13 * Math.sqrt((people.get(id) ?? 0) / largest)),
    priority: id === 'Tashkent' ? 1e9 : id === 'Samarkand' ? 1e8 : (people.get(id) ?? 0),
  }] : []))
  const chosen = items.find(c => c.slug === selected)
  const onMarker = (city: string | null) => setSelected(items.find(c => c.city.en === city)?.slug ?? null)
  const totals = state.status === 'ready' ? [
    [GraduationCap, 'campus.total', state.data.totals.participants], [IdCard, 'campus.totalId', state.data.totals.students],
    [Building2, 'campus.campuses', items.length], [Users, 'campus.communities', state.data.totals.communities],
  ] as const : null

  return (
    <section id="campuses" aria-labelledby="campuses-title" className="border-t border-line bg-raised">
      <div ref={ref} className="mx-auto flex max-w-[75rem] flex-col gap-6 px-4 py-12 sm:px-6 md:py-20">
        <SectionHeading id="campuses-title" title={t('campus.title')} text={t('campus.text')} />
        {state.status === 'error' ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
            <p className="font-bold">{t('campus.error')}</p>
            <button type="button" className={buttonClass('secondary')} onClick={retry}>{t('apps.retry')}</button>
          </div>
        ) : (
          // Stat cards after marketing/stats-showcase of the component library.
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {(totals ?? [null, null, null, null]).map((total, i) => (
              <li key={i} className="flex min-h-24 items-center gap-3 rounded-xl border border-line bg-surface p-4">
                {total ? <Total icon={total[0]} label={t(total[1])} value={total[2]} fewer={total[1] === 'campus.totalId' ? t('campus.fewer') : '—'} />
                  : <span aria-hidden className="h-10 w-full animate-pulse rounded-lg bg-raised" />}
              </li>
            ))}
          </ul>
        )}
        <Reveal className="grid gap-3 lg:grid-cols-[1.15fr_1fr]">
          <div className="min-h-80 overflow-hidden rounded-2xl border border-line bg-surface lg:min-h-[32rem]">
            {near && <Suspense fallback={null}><CampusGlobe markers={markers} selected={chosen?.city.en ?? null} onSelect={onMarker} onHover={setHovered} label={t('campus.globe')} /></Suspense>}
          </div>
          {state.status === 'ready' ? (
            <div className="flex min-w-0 flex-col gap-3">
              <label className="relative">
                <span className="sr-only">{t('campus.search')}</span>
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
                <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t('campus.search')} className="h-11 w-full rounded-lg border border-line bg-surface pr-3 pl-9 text-sm" />
              </label>
              {shown.length === 0 && <p role="status" className="p-4 text-center text-muted">{t('campus.none')}</p>}
              <ul className="flex max-h-[22rem] flex-col gap-2 overflow-y-auto overscroll-contain p-0.5 lg:max-h-[28.5rem]">
                {shown.map(campus => <li key={campus.slug} onPointerEnter={() => setHovered(campus.city.en)} onPointerLeave={() => setHovered(null)} onFocus={() => setHovered(campus.city.en)} onBlur={() => setHovered(null)}><CampusCard campus={campus} active={selected === campus.slug || hovered === campus.city.en} onSelect={() => setSelected(id => (id === campus.slug ? null : campus.slug))} /></li>)}
              </ul>
            </div>
          ) : (
            state.status === 'loading' && <div role="status" aria-label={t('campus.loading')} className="flex flex-col gap-2">{[0, 1, 2, 3, 4].map(i => <span key={i} className="h-17 animate-pulse rounded-xl border border-line bg-surface" />)}</div>
          )}
        </Reveal>
      </div>
    </section>
  )
}

function Total({ icon: Icon, label, value, fewer }: { icon: typeof Users; label: string; value: number | null; fewer: string }) {
  return (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"><Icon aria-hidden className="size-5" strokeWidth={1.75} /></span>
      <span className="min-w-0">
        <span className="block font-mono text-2xl font-bold">{value === null ? <span className="text-sm">{fewer}</span> : <CountUp value={value} />}</span>
        <span className="block truncate text-xs text-muted">{label}</span>
      </span>
    </>
  )
}
