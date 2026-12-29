import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** The example widget of the serverless repository, with the demo data of its manifest. */
const demo = { today: 42, hours: [2, 5, 9, 14, 12, 8, 4, 3] }

export function Pulse({ wide }: { wide?: boolean }) {
  const { t } = useI18n()
  const top = Math.max(...demo.hours)
  return (
    <div className={cn('flex h-44 flex-col overflow-hidden rounded-xl border border-line bg-surface text-left transition-[width] duration-300', wide ? 'w-full max-w-90' : 'w-44')}>
      <p className="truncate border-b border-line px-3 py-2 text-xs font-bold">{t('pulse.title')}</p>
      <div className="flex min-h-0 flex-1 flex-col gap-1 p-3">
        <p className="text-xs text-muted">{t('pulse.campus')}</p>
        <strong className="text-3xl leading-none">{demo.today}</strong>
        <div aria-hidden className="mt-auto flex h-14 items-end gap-1">
          {wide && demo.hours.map((value, i) => <i key={i} className="flex-1 rounded-sm bg-accent" style={{ height: `${(value / top) * 100}%` }} />)}
        </div>
      </div>
    </div>
  )
}
