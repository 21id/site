import { BadgeCheck, CreditCard, LayoutGrid, UserRound, Users } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

/** A sample of the portal, showing the student printed on the card renders. */
export function PortalScreen() {
  const { t } = useI18n()
  const rows = [[t('phone.personal'), '00 001 001'], [t('phone.wave'), 'TAS_25_01'], [t('phone.tribe'), 'PEGASUS']]
  const tabs = [[CreditCard, t('phone.card')], [LayoutGrid, t('phone.apps')], [Users, t('phone.people')], [UserRound, t('phone.profile')]] as const
  return (
    <div className="flex h-full flex-col gap-4 bg-bg px-5 pt-20 pb-6 text-left text-ink">
      <div className="flex items-center gap-4">
        <img src="/card/photo.webp" alt="" width={72} height={72} loading="lazy" className="size-18 rounded-2xl bg-[#d8ffec] object-cover" />
        <div className="min-w-0">
          <p className="text-2xl font-extrabold">Oleg Olegov</p>
          <p className="font-mono text-base text-muted">studenol</p>
        </div>
      </div>
      <p className="flex items-center gap-2 self-start rounded-full bg-accent-soft px-3 py-1.5 text-sm font-bold text-accent-text"><BadgeCheck aria-hidden className="size-4" />{t('phone.verified')}</p>
      <img src="/card/front-sm.webp" alt="" width={760} height={479} loading="lazy" className="w-full rounded-2xl shadow-lg" />
      <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-4">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-3.5"><dt className="text-muted">{label}</dt><dd className="font-mono font-bold">{value}</dd></div>
        ))}
      </dl>
      <ul className="mt-auto grid grid-cols-4 border-t border-line pt-3 text-xs font-semibold text-muted">
        {tabs.map(([Icon, label], index) => (
          <li key={label} className={`flex min-w-0 flex-col items-center gap-1 ${index === 0 ? 'text-accent-text' : ''}`}><Icon aria-hidden className="size-5" /><span className="max-w-full truncate">{label}</span></li>
        ))}
      </ul>
    </div>
  )
}
