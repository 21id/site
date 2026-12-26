import { BentoGrid, type BentoItem } from '../marketing/bento-grid'
import { useI18n } from '@/lib/i18n'

const features = [
  { id: 'card', span: 'wide' }, { id: 'signin', span: 'wide' }, { id: 'profile' }, { id: 'community' }, { id: 'control', span: 'wide' },
] as const

export function Features() {
  const { t } = useI18n()
  const items: BentoItem[] = features.map(feature => ({
    title: t(`f.${feature.id}.title`), description: t(`f.${feature.id}.text`), span: 'span' in feature ? feature.span : 'normal',
  }))
  return <BentoGrid id="features" title={t('features.title')} items={items} effect="spotlight" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 [&>h2]:font-extrabold [&>h2]:sm:text-4xl [&>ul]:md:auto-rows-[minmax(10rem,auto)]" />
}
