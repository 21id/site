import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import type { PublicApp } from '@/lib/apps'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { buttonClass } from '../atoms/button'
import { Deck, DeckCards, DeckItem } from '../media/deck'
import { AppIcon } from './app-tile'

/** An endless card stack over the listed apps: swipe it or press "Next app". */
export function AppDeck({ apps }: { apps: PublicApp[] }) {
  const { t } = useI18n()
  const [first, setFirst] = useState(0)
  const next = () => setFirst(index => (index + 1) % apps.length)
  const order = [...apps.slice(first), ...apps.slice(0, first)]
  return (
    <div className="flex flex-col items-center gap-6">
      <Deck className="h-72 w-full max-w-xs">
        {/* Remounted after each swipe, so the stack never runs out. */}
        <DeckCards key={first} threshold={90} onCurrentIndexChange={index => { if (index) next() }}>
          {order.map((app, depth) => (
            <DeckItem key={app.slug} inert={depth > 0} className={cn('flex-col gap-3 border-line p-6 text-center shadow-lg transition-[rotate]', depth === 1 && 'rotate-6', depth === 2 && '-rotate-6')}>
              <AppIcon app={app} className="size-16" />
              <h3 className="text-xl font-extrabold break-words">{app.name}</h3>
              <p className="line-clamp-3 text-sm text-muted">{app.description}</p>
              <a href={app.url} draggable={false} className="text-sm font-bold text-accent-text underline underline-offset-4">{t('apps.openNamed', { name: app.name })}</a>
            </DeckItem>
          ))}
        </DeckCards>
      </Deck>
      {apps.length > 1 && (
        <button type="button" onClick={next} className={buttonClass('secondary')}>{t('apps.next')}<ArrowRight aria-hidden className="size-4" /></button>
      )}
    </div>
  )
}
