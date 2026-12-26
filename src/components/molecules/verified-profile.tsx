import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { DecryptedText } from '../effects/decrypted-text'

/** What a check of the sample card shows: nickname and campus, nothing else. */
export function VerifiedProfile({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <div className={cn('flex flex-col items-center justify-center gap-1.5 rounded-xl border border-accent-line bg-surface/95 p-3 text-center shadow-2xl backdrop-blur', className)}>
      <svg aria-hidden viewBox="0 0 40 40" className="draw-check size-10 rounded-full bg-(--id21-ok-bg) text-(--id21-ok) sm:size-14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M11 21l6 6 12-13" /></svg>
      <p className="text-sm font-bold text-(--id21-ok)">{t('card.verified')}</p>
      <p className="font-mono text-2xl font-bold sm:text-3xl"><DecryptedText text="studenol" animateOn="view" sequential speed={60} /></p>
      <p className="text-sm font-semibold">School 21 · {t('city.tashkent')}</p>
      <p className="text-xs text-muted">{t('card.only')}</p>
    </div>
  )
}
