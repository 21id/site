import { ArrowRight, ArrowUp } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { links } from '@/lib/links'
import { useI18n } from '@/lib/i18n'
import { reducedMotion } from '@/lib/motion'
import { ButtonLink } from '../atoms/button'
import { Logo } from '../atoms/logo'
import { sections } from './header'

const underline = 'relative inline-block py-0.5 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100'

/** Slides out from under the page (after marketing/reveal-footer of the component library). Never faded, so never blank. */
export function Footer() {
  const { t } = useI18n()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-64, 0])
  return (
    <footer ref={ref} className="overflow-hidden border-t border-line bg-surface">
      <motion.div style={{ y }} className="mx-auto flex max-w-[75rem] flex-col gap-8 px-4 py-10 sm:px-6 md:py-14">
        <div className="flex flex-col items-start gap-5">
          <h2 className="max-w-3xl text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{t('footer.heading')}</h2>
          <ButtonLink magnetic href={links.portal}>{t('hero.signIn')}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
        </div>
        <div className="flex flex-col gap-8 border-t border-line pt-6 sm:flex-row sm:justify-between">
          <div className="flex flex-col items-start gap-3"><Logo className="h-8" /><p className="text-sm text-muted">{t('footer.note')}</p></div>
          <nav className="grid grid-cols-2 gap-10 text-sm">
            <ul className="flex flex-col gap-1.5">
              <li className="text-xs font-bold text-muted">{t('footer.product')}</li>
              {sections.map(([href, key]) => <li key={href}><a className={underline} href={href}>{t(key)}</a></li>)}
            </ul>
            <ul className="flex flex-col gap-1.5">
              <li className="text-xs font-bold text-muted">{t('footer.resources')}</li>
              <li><a className={underline} href={links.docs}>{t('dev.docs')}</a></li>
              <li><a className={underline} href={links.status}>{t('footer.status')}</a></li>
              <li><a className={underline} href={links.source}>GitHub</a></li>
            </ul>
          </nav>
        </div>
        <button type="button" onClick={() => scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })} className="inline-flex h-9 items-center gap-1.5 self-end rounded-full border border-line px-3 text-xs font-semibold text-muted hover:text-ink">
          {t('footer.top')}<ArrowUp aria-hidden className="size-3.5" />
        </button>
      </motion.div>
    </footer>
  )
}
