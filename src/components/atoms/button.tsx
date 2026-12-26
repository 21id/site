import type { ComponentProps, PointerEvent } from 'react'
import { reducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

export const buttonClass = (variant: 'primary' | 'secondary' = 'primary', className?: string) => cn(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-bold transition-[translate,scale,background-color,border-color] duration-200 active:scale-[.97]',
  variant === 'primary' ? 'bg-accent text-accent-ink hover:bg-(--id21-action-hover)' : 'border border-line bg-surface text-ink hover:border-accent-line',
  className,
)

/* Magnetic pull, from actions/magnetic-button of the component library, on a link. */
function pull(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== 'mouse' || reducedMotion()) return
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.translate = `${(event.clientX - box.left - box.width / 2) * 0.25}px ${(event.clientY - box.top - box.height / 2) * 0.35}px`
}
const release = (event: PointerEvent<HTMLAnchorElement>) => { event.currentTarget.style.translate = '' }

export function ButtonLink({ variant, className, magnetic, ...props }: ComponentProps<'a'> & { variant?: 'primary' | 'secondary'; magnetic?: boolean }) {
  return <a className={buttonClass(variant, className)} {...(magnetic && { onPointerMove: pull, onPointerLeave: release })} {...props} />
}
