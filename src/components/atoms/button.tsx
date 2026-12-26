import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const buttonClass = (variant: 'primary' | 'secondary' = 'primary', className?: string) => cn(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius)] px-5 text-sm font-bold transition-[transform,background-color] hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
  variant === 'primary' ? 'bg-accent text-accent-ink shadow-[0_8px_24px_-10px_var(--accent)]' : 'border border-line bg-surface text-ink',
  className,
)

export function ButtonLink({ variant, className, ...props }: ComponentProps<'a'> & { variant?: 'primary' | 'secondary' }) {
  return <a className={buttonClass(variant, className)} {...props} />
}
