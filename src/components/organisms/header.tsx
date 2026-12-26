import { links } from '@/lib/links'
import { useI18n } from '@/lib/i18n'
import { ButtonLink } from '../atoms/button'
import { LanguageSelect, ThemeToggle } from '../molecules/controls'

export function Logo() {
  return <a href="/" className="inline-flex"><span className="rounded-lg bg-[#2b6a4d] p-2"><img src="/21.svg" alt="21ID" width={40} height={20} /></span></a>
}

export function Header() {
  const { t } = useI18n()
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink">{t('nav.skip')}</a>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Logo />
        <nav className="ml-6 hidden gap-6 text-sm font-semibold text-muted lg:flex">
          <a className="hover:text-ink" href="#features">{t('nav.features')}</a>
          <a className="hover:text-ink" href="#apps">{t('nav.apps')}</a>
          <a className="hover:text-ink" href="#developers">{t('nav.developers')}</a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSelect />
          <ThemeToggle />
          <ButtonLink href={links.portal} className="px-4">{t('nav.signIn')}</ButtonLink>
        </div>
      </div>
    </header>
  )
}
