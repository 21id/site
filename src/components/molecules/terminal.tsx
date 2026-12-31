import { RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { reducedMotion } from '@/lib/motion'

// The real commands of the 21id CLI, with its own output (shortened where it prints sizes and addresses).
export const script = [
  ['21id init my-app', 'Created the files in ./my-app\nNext: cd my-app && 21id dev'],
  ['21id dev', 'Running at http://localhost:4321 (fake 21ID, local data in .21id/dev). Ctrl+C to stop.'],
  ['21id login', 'Open the address shown and confirm the code.\nLogged in.'],
  ['21id link my-app', 'Linked to My app (my-app)'],
  ['21id deploy', 'Deployed version 1\nhttps://my-app.21app.uz'],
] as const

const length = script.reduce((sum, [command]) => sum + command.length + 6, 0)

/** Types the commands once when started. `onStep` reports how many commands have finished. */
export function Terminal({ start, onStep }: { start: boolean; onStep: (done: number) => void }) {
  const { t } = useI18n()
  const [at, setAt] = useState(0)
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (!start) return
    if (reducedMotion()) return setAt(length)
    setAt(0)
    const timer = setInterval(() => setAt(n => { if (n + 1 >= length) clearInterval(timer); return n + 1 }), 55)
    return () => clearInterval(timer)
  }, [start, run])

  let left = at
  const lines = script.map(([command, output]) => {
    const typed = Math.max(0, Math.min(command.length, left))
    const finished = left >= command.length + 6
    const started = left > 0
    left -= command.length + 6
    return { command, output, typed, finished, started }
  })
  const done = lines.filter(l => l.finished).length
  useEffect(() => onStep(done), [done, onStep])

  return (
    <figure className="terminal flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface text-ink shadow-xl">
      <figcaption className="flex items-center justify-between border-b border-line px-4 py-1.5 font-mono text-xs text-muted">
        {t('dev.terminal')}
        <button type="button" onClick={() => setRun(n => n + 1)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 hover:bg-raised"><RotateCcw aria-hidden className="size-3.5" />{t('dev.replay')}</button>
      </figcaption>
      <p className="sr-only">{script.map(([command]) => command).join(', ')}</p>
      {/* Every line keeps its height before it is typed, so nothing shifts. */}
      <ol aria-hidden className="flex flex-col gap-3 p-4 font-mono text-[13px] leading-relaxed sm:p-5">
        {lines.map(line => (
          <li key={line.command}>
            <span className={line.started ? 'block' : 'block opacity-30'}><span className="text-accent-text">$ </span><span className={line.started && !line.finished ? 'caret' : undefined}>{line.started ? line.command.slice(0, line.typed) : line.command}</span></span>
            <span className={`block break-words whitespace-pre-wrap text-muted transition-opacity ${line.finished ? '' : 'opacity-25'}`}>{line.output}</span>
          </li>
        ))}
      </ol>
    </figure>
  )
}
