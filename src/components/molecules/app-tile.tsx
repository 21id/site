import { ArrowUpRight } from 'lucide-react'
import type { PublicApp } from '@/lib/apps'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function AppIcon({ app, className }: { app: PublicApp; className?: string }) {
  const box = cn('size-12 shrink-0 rounded-xl', className)
  return app.icon_url?.startsWith('https://')
    ? <img src={app.icon_url} alt="" width={48} height={48} loading="lazy" referrerPolicy="no-referrer" className={cn(box, 'object-cover')} />
    : <span aria-hidden className={cn(box, 'grid place-items-center bg-accent-soft text-xl font-extrabold text-accent-text')}>{[...app.name][0]?.toUpperCase()}</span>
}

export function AppTile({ app }: { app: PublicApp }) {
  const { t } = useI18n()
  return (
    <a href={app.url} className="group relative flex h-full min-w-0 flex-col gap-3 overflow-hidden rounded-[var(--radius)] border border-line bg-surface p-5 shadow-sm hover:border-accent">
      <span aria-hidden className="absolute top-0 right-0 grid size-9 place-items-center rounded-bl-[var(--radius)] bg-accent text-accent-ink"><ArrowUpRight className="size-4" /></span>
      <span className="flex min-w-0 items-center gap-3 pr-8">
        <AppIcon app={app} />
        <span className="min-w-0">
          <span className="block font-extrabold break-words">{app.name}</span>
          {app.author && <span className="block text-xs text-muted">{t('apps.by', { name: app.author })}</span>}
        </span>
      </span>
      <span className="text-sm leading-relaxed break-words text-muted">{app.description}</span>
    </a>
  )
}
