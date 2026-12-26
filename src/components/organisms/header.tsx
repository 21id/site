import { useEffect, useState } from 'react'
import { links } from '@/lib/links'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { ButtonLink } from '../atoms/button'
import { Logo } from '../atoms/logo'
import { LanguageSelect, ThemeToggle } from '../molecules/controls'

export const sections = [['#apps', 'nav.apps'], ['#campuses', 'nav.campuses'], ['#developers', 'nav.developers']] as const

/** Full-width at the top, a floating pill once scrolled (after marketing/scroll-pill-header of the component library). */
export function Header({ onLogo }: { onLogo: () => void }) {
  const { t } = useI18n()
  const [pill, setPill] = useState(false)
  useEffect(() => {
    const update = () => setPill(scrollY > 24)
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])
  return (
    <header className="sticky top-0 z-40 h-16">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink">{t('nav.skip')}</a>
      <div className={cn('mx-auto flex h-14 items-center gap-1 border px-3 transition-[max-width,translate,border-color,background-color,border-radius,box-shadow] duration-300 sm:gap-2',
        pill ? 'max-w-[min(56rem,calc(100%-1rem))] translate-y-2 rounded-full border-line bg-surface/80 shadow-lg backdrop-blur-xl' : 'max-w-[75rem] translate-y-1 rounded-none border-transparent')}>
        <a href="#main" onClick={onLogo} className="inline-flex p-2"><Logo /></a>
        <nav className="ml-4 hidden gap-1 text-sm font-semibold text-muted md:flex">
          {sections.map(([href, key]) => <a key={href} href={href} className="rounded-full px-3 py-2 hover:bg-raised hover:text-ink">{t(key)}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <LanguageSelect />
          <ThemeToggle />
          <ButtonLink href={links.portal} className={cn('min-h-10 px-4 transition-[border-radius]', pill && 'rounded-full')}>{t('nav.signIn')}</ButtonLink>
        </div>
      </div>
    </header>
  )
}
