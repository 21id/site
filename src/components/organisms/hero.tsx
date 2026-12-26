import { ArrowRight } from 'lucide-react'
import { links } from '@/lib/links'
import { useI18n } from '@/lib/i18n'
import { ButtonLink } from '../atoms/button'
import { PixelField } from '../atoms/pixel-field'
import { IdCard } from '../molecules/id-card'

export function Hero() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <PixelField id="hero-pixels" />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[0.85fr_1.15fr] lg:py-16">
        <div className="flex min-w-0 flex-col items-start gap-5">
          <p className="font-mono text-sm font-bold text-accent-text">// {t('hero.eyebrow')}</p>
          <h1 id="hero-title" className="text-5xl leading-[0.95] font-extrabold tracking-tighter sm:text-6xl xl:text-7xl">
            <span className="block text-muted">{t('hero.title1')}</span>
            <span className="block">{t('hero.title2')}</span>
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-muted text-pretty">{t('hero.text')}</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={links.portal}>{t('hero.open')}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
            <ButtonLink href="#apps" variant="secondary">{t('hero.apps')}</ButtonLink>
          </div>
        </div>
        <div className="flex min-w-0 justify-center lg:justify-end"><IdCard /></div>
      </div>
    </section>
  )
}
