import { ArrowRight } from 'lucide-react'
import { links } from '@/lib/links'
import { useI18n } from '@/lib/i18n'
import { ButtonLink } from '../atoms/button'
import { SectionHeading } from '../atoms/heading'

const commands = [['21id login', 'dev.c1'], ['21id init', 'dev.c2'], ['21id dev', 'dev.c3'], ['21id deploy', 'dev.c4']] as const

export function Developers() {
  const { t } = useI18n()
  return (
    <section id="developers" aria-labelledby="developers-title" className="border-t border-line bg-raised">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 md:grid-cols-2">
        <div className="flex min-w-0 flex-col items-start gap-6">
          <SectionHeading id="developers-title" title={t('dev.title')} text={t('dev.text')} />
          <ButtonLink href={links.docs}>{t('dev.docs')}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
        </div>
        <figure className="min-w-0 overflow-hidden rounded-[var(--radius)] bg-[#0e1310] text-[#eef5f1] shadow-xl">
          <figcaption className="border-b border-white/10 px-5 py-3 font-mono text-xs text-[#a3b2aa]">{t('dev.terminal')}</figcaption>
          <ol className="flex flex-col gap-4 p-5 font-mono text-sm">
            {commands.map(([command, key]) => (
              <li key={command}>
                <span className="block text-[#a3b2aa]"># {t(key)}</span>
                <code className="block"><span className="text-[#3fe08e]">$ </span>{command}</code>
              </li>
            ))}
          </ol>
        </figure>
      </div>
    </section>
  )
}
