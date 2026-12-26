import { links } from '@/lib/links'
import { useI18n } from '@/lib/i18n'
import { ButtonLink } from '../atoms/button'
import { PixelField } from '../atoms/pixel-field'
import { Logo } from './header'

export function Footer() {
  const { t } = useI18n()
  return (
    <>
      <section aria-labelledby="cta-title" className="relative isolate flex flex-col items-center gap-6 overflow-hidden px-4 py-20 text-center sm:py-28">
        <PixelField id="cta-pixels" />
        <h2 id="cta-title" className="max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{t('cta.title')}</h2>
        <ButtonLink href={links.portal}>{t('nav.signIn')}</ButtonLink>
      </section>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-col items-start gap-2"><Logo /><p className="text-muted">{t('footer.note')}</p></div>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 font-semibold">
            <li><a className="hover:underline" href={links.docs}>{t('dev.docs')}</a></li>
            <li><a className="hover:underline" href={links.status}>{t('footer.status')}</a></li>
            <li><a className="hover:underline" href={links.source}>GitHub</a></li>
          </ul>
        </div>
      </footer>
    </>
  )
}
