import { useApps } from '@/lib/apps'
import { useI18n } from '@/lib/i18n'
import { buttonClass, ButtonLink } from '../atoms/button'
import { SectionHeading } from '../atoms/heading'
import { AppDeck } from '../molecules/app-deck'
import { AppTile } from '../molecules/app-tile'

export function Apps() {
  const { t } = useI18n()
  const [state, retry] = useApps()
  const panel = 'flex flex-col items-center gap-4 rounded-[var(--radius)] border border-dashed border-line bg-surface px-6 py-14 text-center'
  return (
    <section id="apps" aria-labelledby="apps-title" className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading id="apps-title" title={t('apps.title')} text={t('apps.text')} />
      {state.status === 'loading' && <p role="status" className={`${panel} animate-pulse text-muted motion-reduce:animate-none`}>{t('apps.loading')}</p>}
      {state.status === 'error' && (
        <div role="alert" className={panel}>
          <p className="font-bold">{t('apps.error')}</p>
          <button type="button" className={buttonClass('secondary')} onClick={retry}>{t('apps.retry')}</button>
        </div>
      )}
      {state.status === 'ready' && (state.items.length === 0 ? (
        <div className={panel}>
          <p aria-hidden className="grid grid-cols-3 gap-1">{[1, 0, 1, 0, 1, 0, 1, 0, 0].map((on, i) => <span key={i} className={`size-3 rounded-sm ${on ? 'bg-accent' : 'bg-line'}`} />)}</p>
          <h3 className="text-xl font-extrabold">{t('apps.empty.title')}</h3>
          <p className="max-w-md text-muted">{t('apps.empty.text')}</p>
          <ButtonLink href="#developers">{t('nav.developers')}</ButtonLink>
        </div>
      ) : (
        <>
          <div className="overflow-x-clip py-2"><AppDeck apps={state.items} /></div>
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-extrabold">{t('apps.all')}</h3>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{state.items.map(app => <li key={app.slug} className="min-w-0"><AppTile app={app} /></li>)}</ul>
          </div>
        </>
      ))}
    </section>
  )
}
