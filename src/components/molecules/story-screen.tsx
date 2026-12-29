import { BadgeCheck, LayoutGrid, ScanQrCode, Search, Users } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { Logo } from '../atoms/logo'
import { Pulse } from './pulse'

/** The four phone screens of the scroll story: card, public profile, app, main screen. All show the made-up sample student. */
export function StoryScreen({ step }: { step: number }) {
  const { t } = useI18n()
  const [visits, setVisits] = useState(1)
  const rows = [[t('phone.personal'), '00 001 001'], [t('phone.wave'), 'TAS_25_01'], [t('phone.tribe'), 'PEGASUS']]
  const photo = (size: string) => <img src="/card/photo.webp" alt="" width={96} height={96} loading="lazy" className={`${size} rounded-full bg-raised object-cover`} />
  return (
    <div key={step} className="pop-in flex h-full flex-col gap-4 bg-bg px-5 pt-20 pb-6 text-left text-ink">
      {step === 0 && <>
        <img src="/card/front-sm.webp" alt="" width={760} height={479} loading="lazy" className="w-full rounded-2xl shadow-lg" />
        <p className="text-2xl font-extrabold">Oleg Olegov</p>
        <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-4">
          {rows.map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-3.5"><dt className="text-muted">{label}</dt><dd className="font-mono font-bold">{value}</dd></div>)}
        </dl>
      </>}
      {step === 1 && <>
        <p className="flex items-center gap-2 self-center rounded-full bg-raised px-4 py-1.5 font-mono text-sm text-muted"><ScanQrCode aria-hidden className="size-4 text-accent-text" strokeWidth={1.75} />21id.uz/studenol</p>
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-8 text-center">
          {photo('size-24')}
          <p className="font-mono text-3xl font-bold">studenol</p>
          <p className="font-semibold">School 21 · {t('city.tashkent')}</p>
          <p className="flex items-center gap-2 rounded-full bg-(--id21-ok-bg) px-3 py-1.5 text-sm font-bold text-(--id21-ok)"><BadgeCheck aria-hidden className="size-4" />{t('card.verified')}</p>
        </div>
        <p className="text-center text-sm text-muted">{t('card.only')}</p>
      </>}
      {step === 2 && <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-lg">
        <p className="flex items-center gap-3 border-b border-line px-4 py-3 font-bold">{photo('size-8')}{t('phone.starter')}</p>
        <div className="flex flex-1 flex-col items-center justify-center gap-5 px-4 text-center">
          <p className="text-2xl font-extrabold">{t('phone.hello')}</p>
          <button type="button" tabIndex={-1} onClick={() => setVisits(n => n + 1)} className="rounded-lg bg-accent px-5 py-3 font-bold text-accent-ink">{t('phone.count')}</button>
          <p className="font-mono text-muted">{t('phone.visits', { n: String(visits) })}</p>
        </div>
        <p className="border-t border-line px-4 py-3 text-center font-mono text-xs text-muted">my-app.21app.uz</p>
      </div>}
      {step === 3 && <>
        <div className="flex items-center justify-between"><Logo className="h-7" />{photo('size-10')}</div>
        <p className="text-2xl font-extrabold">{t('phone.hello')}</p>
        <img src="/card/front-sm.webp" alt="" width={760} height={479} loading="lazy" className="w-full rounded-2xl shadow-lg" />
        <div className="grid grid-cols-3 gap-2">{[ScanQrCode, Search, Users].map((Icon, i) => <span key={i} className="grid h-14 place-items-center rounded-xl border border-line bg-surface text-accent-text"><Icon aria-hidden className="size-5" strokeWidth={1.75} /></span>)}</div>
        <div className="flex gap-3">
          <Pulse />
          <span className="grid flex-1 place-items-center rounded-xl border-2 border-dashed border-accent-line text-accent-text"><LayoutGrid aria-hidden className="size-7" strokeWidth={1.75} /></span>
        </div>
      </>}
    </div>
  )
}
