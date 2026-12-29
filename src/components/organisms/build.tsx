import { ArrowRight, AppWindow, Database, LayoutGrid, LogIn } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useI18n } from '@/lib/i18n'
import { guide } from '@/lib/links'
import { samples, tokens, type Sample } from '@/lib/samples'
import { cn } from '@/lib/utils'
import { buttonClass } from '../atoms/button'
import { CopyButton } from '../atoms/copy'
import { SectionHeading } from '../atoms/heading'
import { Pulse } from '../molecules/pulse'

const kinds: [Sample, typeof LogIn][] = [['signin', LogIn], ['app', AppWindow], ['server', Database], ['widget', LayoutGrid]]
const color = { comment: 'text-muted', string: 'text-accent-text', keyword: 'font-bold' }

/** Four things to build: the code on one side, what it does on the other. */
export function Build() {
  const { t, locale } = useI18n()
  const [kind, setKind] = useState<Sample>('signin')
  const list = useRef<HTMLDivElement>(null)
  const sample = samples[kind]

  function keys(event: KeyboardEvent) {
    const at = kinds.findIndex(([id]) => id === kind)
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: kinds.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    const next = (to + kinds.length) % kinds.length
    setKind(kinds[next][0])
    list.current!.querySelectorAll<HTMLElement>('[role=tab]')[next].focus()
  }

  return (
    <section aria-labelledby="build-title" className="mx-auto flex max-w-[75rem] flex-col gap-8 px-4 py-12 sm:px-6 md:py-20">
      <SectionHeading id="build-title" title={t('build.title')} text={t('build.text')} />
      <div className="grid gap-4 lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-8">
        <div ref={list} role="tablist" aria-label={t('build.title')} onKeyDown={keys} className="grid grid-cols-2 content-start gap-2 lg:grid-cols-1">
          {kinds.map(([id, Icon]) => {
            const active = id === kind
            return (
              <button key={id} type="button" role="tab" id={`build-${id}`} aria-selected={active} aria-controls="build-panel" tabIndex={active ? 0 : -1} onClick={() => setKind(id)}
                className={cn('flex min-h-14 min-w-0 items-center gap-3 rounded-xl border p-3 text-left text-sm font-extrabold transition-[background-color,border-color] duration-200 lg:p-4 lg:text-base',
                  active ? 'border-accent-line bg-accent-soft' : 'border-line bg-surface hover:border-accent-line')}>
                <Icon aria-hidden className="size-5 shrink-0 text-accent-text" strokeWidth={1.75} />
                <span className="min-w-0 wrap-break-word hyphens-auto">{t(`build.${id}.title`)}</span>
              </button>
            )
          })}
        </div>
        <div role="tabpanel" id="build-panel" aria-labelledby={`build-${kind}`} className="flex min-w-0 flex-col gap-4 lg:min-h-[45rem]">
          <p key={kind} className="pop-in max-w-2xl text-base leading-relaxed text-pretty text-muted sm:text-lg">{t(`build.${kind}.text`)}</p>
          <figure className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface">
            <figcaption className="flex items-center justify-between gap-3 border-b border-line py-1 pr-1.5 pl-4 font-mono text-xs text-muted"><span className="truncate">{sample.file}</span><CopyButton text={sample.code} /></figcaption>
            <pre tabIndex={0} aria-label={sample.file} className="overflow-x-auto p-4 font-mono text-xs leading-relaxed -outline-offset-2! sm:text-[13px]"><code>
              {tokens(sample.code).map((token, i) => <span key={i} className={token.kind && color[token.kind]}>{token.text}</span>)}
            </code></pre>
          </figure>
          <Result kind={kind} />
          <a href={guide(locale, sample.docs)} className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-accent-text underline-offset-4 hover:underline">{t('build.docs')}<ArrowRight aria-hidden className="size-4" /></a>
        </div>
      </div>
    </section>
  )
}

function Frame({ address, label, children }: { address: string; label: string; children: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-bg">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 text-xs text-muted"><span className="truncate font-mono">{address}</span><span className="shrink-0">{label}</span></figcaption>
      <div className="flex min-h-40 flex-wrap items-center justify-center gap-4 p-4 text-center">{children}</div>
    </figure>
  )
}

function Result({ kind }: { kind: Sample }) {
  const { t } = useI18n()
  const [signed, setSigned] = useState(false)
  const [visits, setVisits] = useState(0)
  const [wide, setWide] = useState(true)
  const visit = <button type="button" onClick={() => setVisits(n => n + 1)} className={buttonClass()}>{t('phone.count')}</button>

  if (kind === 'signin') return (
    <Frame address="example.org" label={t('build.result')}>
      {signed
        ? <div className="pop-in flex flex-col items-center gap-2"><p className="text-xl font-extrabold">{t('phone.hello')}</p><button type="button" onClick={() => setSigned(false)} className={buttonClass('secondary')}>{t('build.again')}</button></div>
        : <span className="inline-flex w-66 max-w-full"><button type="button" className="id21-sign-in" aria-label="Sign in with 21ID" onClick={() => setSigned(true)} /></span>}
    </Frame>
  )
  if (kind === 'app') return (
    <Frame address="my-app.21app.uz" label={t('build.result')}>
      <div className="flex flex-col items-center gap-3"><p className="text-xl font-extrabold">{t('phone.hello')}</p>{visit}<p role="status" className="font-mono text-sm text-muted">{visits > 0 && t('phone.visits', { n: String(visits) })}&nbsp;</p></div>
    </Frame>
  )
  if (kind === 'server') return (
    <Frame address="POST /api/visits" label={t('build.result')}>
      {visit}
      <table className="min-w-56 border-collapse rounded-lg text-left font-mono text-sm">
        <caption className="pb-2 text-left text-xs text-muted">SQLite · visits</caption>
        <thead><tr className="border-b border-line text-muted"><th className="py-1.5 pr-6 font-normal">sub</th><th className="py-1.5 font-normal">visits</th></tr></thead>
        <tbody><tr className="border-b border-line"><td className="py-1.5 pr-6">{visits ? 'dev-student' : '—'}</td><td className="py-1.5" role="status">{visits || '—'}</td></tr></tbody>
      </table>
    </Frame>
  )
  return (
    <Frame address="app.21id.uz" label={t('build.demo')}>
      <div className="flex w-full flex-col items-center gap-3">
        <Pulse wide={wide} />
        <div role="group" aria-label={t('build.size')} className="flex gap-1 rounded-lg bg-raised p-1">
          {([false, true] as const).map(value => <button key={String(value)} type="button" aria-pressed={wide === value} onClick={() => setWide(value)} className={cn('min-h-9 rounded-lg px-4 text-sm font-semibold', wide === value && 'bg-accent text-accent-ink')}>{t(value ? 'build.wide' : 'build.small')}</button>)}
        </div>
      </div>
    </Frame>
  )
}
