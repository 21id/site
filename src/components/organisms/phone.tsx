import { lazy, Suspense } from 'react'
import { useI18n } from '@/lib/i18n'
import { SectionHeading } from '../atoms/heading'
import { PortalScreen } from './portal-screen'

const DeviceMockup = lazy(() => import('../media/device-mockup').then(module => ({ default: module.DeviceMockup })))

export function Phone() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="phone-title" className="overflow-clip border-y border-line bg-raised">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 md:grid-cols-2">
        <SectionHeading id="phone-title" title={t('phone.title')} text={t('phone.text')} />
        <div role="img" aria-label={t('phone.label')} className="portal-phone min-h-[36rem] min-w-0">
          <Suspense fallback={null}>
            <div inert className="[&_.hero-demo]:max-w-none"><DeviceMockup device="phone" controls={false} screens={{ phone: <PortalScreen /> }} /></div>
          </Suspense>
        </div>
      </div>
    </section>
  )
}
