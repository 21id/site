import { cn } from '@/lib/utils'

/** The official 21ID mark, vendored from brand/. Blue on light and dark. */
export function Logo({ className }: { className?: string }) {
  return <img src="/21id-blue.svg" alt="21ID" width={49} height={24} className={cn('h-6 w-auto', className)} />
}
