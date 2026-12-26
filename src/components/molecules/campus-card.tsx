import { useState } from 'react'
import { campusTag, countryName, emblem, type Campus } from '@/lib/campuses'
import { htmlLang, useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { CountUp } from '../atoms/count-up'

/** City coat of arms, or its initial when there is no free one. */
function Emblem({ city }: { city: string }) {
  const [missing, setMissing] = useState(false)
  return missing
    ? <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent-soft font-extrabold text-accent-text">{city[0]}</span>
    : <img src={emblem(city)} alt="" width={44} height={44} loading="lazy" onError={() => setMissing(true)} className="size-11 shrink-0 object-contain" />
}

export function CampusCard({ campus, active, onSelect }: { campus: Campus; active: boolean; onSelect: () => void }) {
  const { locale, t } = useI18n()
  const students = campus.students === null ? t('campus.fewer') : campus.students
  return (
    <button type="button" aria-pressed={active} onClick={onSelect}
      className={cn('flex w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-[translate,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-accent-line',
        active ? 'border-accent bg-accent-soft' : 'border-line bg-surface')}>
      <Emblem city={campus.city.en} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-extrabold">{campus.city[locale]}{campusTag(campus) && <span className="ml-1.5 font-mono text-xs text-muted">{campusTag(campus)}</span>}</span>
        <span className="block truncate text-xs text-muted">{countryName(campus.country, htmlLang[locale])}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block font-mono text-lg leading-tight font-bold">{campus.participants === null ? '—' : <CountUp value={campus.participants} />}</span>
        <span className="block text-xs text-muted">{t('campus.participants')}</span>
        <span className="block text-xs font-semibold text-accent-text">{t('campus.onId', { n: String(students) })}</span>
      </span>
    </button>
  )
}
