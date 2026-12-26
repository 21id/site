import { ArrowUpRight } from 'lucide-react'
import type { PublicApp } from '@/lib/apps'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function AppIcon({ app, className }: { app: PublicApp; className?: string }) {
  const box = cn('size-14 shrink-0 rounded-xl', className)
  return app.icon_url?.startsWith('https://')
    ? <img src={app.icon_url} alt="" width={56} height={56} loading="lazy" referrerPolicy="no-referrer" className={cn(box, 'object-cover')} />
    : <span aria-hidden className={cn(box, 'grid place-items-center bg-accent-soft text-2xl font-extrabold text-accent-text')}>{[...app.name][0]?.toUpperCase()}</span>
}

/** Icon, name, one line, author. Hover or focus slides up a preview with the full text and the address. */
export function AppCard({ app, large }: { app: PublicApp; large?: boolean }) {
  const { t } = useI18n()
  const host = app.url.replace(/^https:\/\//, '').replace(/\/$/, '')
  return (
    <a href={app.url} className={cn('group relative flex h-full min-w-0 flex-col gap-3 overflow-hidden rounded-xl border border-line bg-surface p-4 transition-[translate,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-accent-line hover:shadow-xl', large && 'min-h-52 justify-between p-6')}>
      <span className="flex min-w-0 items-center gap-3">
        <AppIcon app={app} className={large ? 'size-20' : undefined} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-extrabold">{app.name}</span>
          <span className="block truncate text-xs text-muted">{app.author ? t('apps.by', { name: app.author }) : host}</span>
        </span>
        <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
      <span className={cn('text-sm leading-relaxed text-muted', large ? 'line-clamp-2' : 'line-clamp-1')}>{app.description}</span>
      {app.category && <span className="self-start rounded-full bg-raised px-2.5 py-0.5 text-xs font-semibold">{app.category}</span>}
      <span aria-hidden className="absolute inset-0 flex translate-y-full flex-col justify-between gap-2 bg-surface/97 p-4 transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0 pointer-coarse:hidden">
        <span className="line-clamp-3 text-sm leading-relaxed">{app.description}</span>
        <span className="flex items-center justify-between gap-3 text-xs">
          <span className="truncate font-mono text-muted">{host}</span>
          <span className="shrink-0 rounded-lg bg-accent px-3 py-1.5 font-bold text-accent-ink">{t('apps.open')}</span>
        </span>
      </span>
    </a>
  )
}
