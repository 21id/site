import { ArrowDown } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { BlockWaves } from '../atoms/block-waves'
import { ButtonLink } from '../atoms/button'
import { SignIn } from '../atoms/sign-in'
import { IdCard } from '../molecules/id-card'

export function Hero() {
  const { t } = useI18n()
  return (
    <div className="relative isolate">
    <BlockWaves />
    <section aria-labelledby="hero-title" className="mx-auto grid max-w-[75rem] items-center gap-7 px-4 pt-4 pb-8 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10 lg:pt-10 lg:pb-12">
      <div className="flex min-w-0 flex-col items-start gap-3 sm:gap-5">
        <p className="rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-xs font-bold text-accent-text sm:text-sm">{t('hero.eyebrow')}</p>
        <h1 id="hero-title" className="text-[2.6rem] leading-[0.98] font-extrabold tracking-tighter sm:text-6xl xl:text-7xl">
          <span className="block text-muted">{t('hero.title1')}</span>
          <span className="block">{t('hero.title2')}</span>
        </h1>
        <p className="max-w-md text-base leading-relaxed text-muted text-pretty sm:text-lg">{t('hero.text')}</p>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <SignIn className="w-66 max-w-full" />
          <ButtonLink href="#apps" variant="secondary">{t('hero.apps')}</ButtonLink>
        </div>
        <a href="#developers" className="group inline-flex min-h-11 items-center gap-2 text-sm font-bold text-accent-text underline-offset-4 hover:underline">{t('hero.build')}<ArrowDown aria-hidden className="size-4 transition-transform group-hover:translate-y-0.5" /></a>
      </div>
      <div className="flex min-w-0 justify-center lg:justify-end"><IdCard /></div>
    </section>
    </div>
  )
}
