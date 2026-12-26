import { ArrowRight } from 'lucide-react'
import { links } from '@/lib/links'
import { useI18n } from '@/lib/i18n'
import { ButtonLink } from '../atoms/button'
import { IdCard } from '../molecules/id-card'

export function Hero() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="hero-title" className="mx-auto grid max-w-[75rem] items-center gap-7 px-4 pt-4 pb-8 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10 lg:pt-10 lg:pb-12">
      <div className="flex min-w-0 flex-col items-start gap-3 sm:gap-5">
        <p className="rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-xs font-bold text-accent-text sm:text-sm">{t('hero.eyebrow')}</p>
        <h1 id="hero-title" className="text-[2.6rem] leading-[0.98] font-extrabold tracking-tighter sm:text-6xl xl:text-7xl">
          <span className="block text-muted">{t('hero.title1')}</span>
          <span className="block">{t('hero.title2')}</span>
        </h1>
        <p className="max-w-md text-base leading-relaxed text-muted text-pretty sm:text-lg">{t('hero.text')}</p>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <ButtonLink magnetic href={links.portal}>{t('hero.signIn')}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
          <ButtonLink href="#apps" variant="secondary">{t('hero.apps')}</ButtonLink>
        </div>
      </div>
      <div className="flex min-w-0 justify-center lg:justify-end"><IdCard /></div>
    </section>
  )
}
