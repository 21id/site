import { useI18n } from '@/lib/i18n'

/** The page has two sides, like the card. The bar under the logo, drawn across the whole page, is the edge between them. */
export function Turn() {
  const { t } = useI18n()
  return (
    <section id="developers" aria-labelledby="turn-title" className="turn">
      <div aria-hidden className="back absolute inset-x-0 -bottom-px h-1/2" />
      <div aria-hidden className="turn-bar turn-bar-thin" />
      <div className="turn-bar turn-bar-main">
        <div className="turn-text">
          <h2 id="turn-title" className="text-4xl leading-none font-extrabold tracking-tighter text-balance sm:text-6xl lg:text-7xl">{t('turn.title')}</h2>
          <p className="mt-4 max-w-xl text-base sm:text-xl">{t('turn.text')}</p>
        </div>
      </div>
      <div aria-hidden className="turn-bar turn-bar-thin turn-bar-last" />
    </section>
  )
}
