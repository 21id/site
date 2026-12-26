export function SectionHeading({ id, title, text }: { id: string; title: string; text?: string }) {
  return (
    <header className="flex max-w-2xl flex-col gap-3">
      <span aria-hidden className="font-mono text-sm font-bold text-accent-text">//</span>
      <h2 id={id} className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {text && <p className="text-base leading-relaxed text-muted text-pretty">{text}</p>}
    </header>
  )
}
