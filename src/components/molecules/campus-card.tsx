import { useState, type ReactNode } from 'react'
import { emblem, type Campus } from '@/lib/campuses'
import { useI18n } from '@/lib/i18n'
import { CountUp } from '../atoms/count-up'

/** City coat of arms, or its initial when there is no free one. */
function Emblem({ city }: { city: string }) {
  const [missing, setMissing] = useState(false)
  return missing
    ? <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-xl bg-accent-soft text-3xl font-extrabold text-accent-text sm:size-28">{city[0]}</span>
    : <img src={emblem(city)} alt="" width={112} height={112} loading="lazy" onError={() => setMissing(true)} className="size-20 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 sm:size-28" />
}

export function CampusCard({ campus }: { campus: Campus }) {
  const { locale, t } = useI18n()
  const count = (value: number | null) => (value === null ? <span className="text-sm">{t('campus.fewer')}</span> : <CountUp value={value} />)
  const rows: [string, ReactNode][] = [
    [t('campus.new'), count(campus.new_30d)], [t('campus.apps'), count(campus.apps)],
    [t('campus.communities'), count(campus.communities)], [t('campus.tribes'), count(campus.tribes)],
  ]
  return (
    <article className="group flex h-full min-w-0 flex-col gap-5 rounded-2xl border border-line bg-surface p-5 transition-[translate,border-color] duration-200 hover:-translate-y-1 hover:border-accent-line sm:p-6">
      <div className="flex items-center gap-4">
        <Emblem city={campus.city.en} />
        <div className="min-w-0">
          <h3 className="text-2xl font-extrabold tracking-tight wrap-break-word sm:text-3xl">{campus.city[locale]}</h3>
          <p className="mt-2 font-mono text-4xl leading-none font-bold text-accent-text sm:text-5xl">{count(campus.students)}</p>
          <p className="mt-1 text-sm text-muted">{t('campus.students')}</p>
        </div>
      </div>
      <dl className="mt-auto grid grid-cols-2 gap-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col-reverse justify-end rounded-xl bg-raised p-3">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="flex min-h-8 items-center font-mono text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}
