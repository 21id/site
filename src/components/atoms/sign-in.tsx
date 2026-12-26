import { links } from '@/lib/links'
import { cn } from '@/lib/utils'
// Official button, vendored unchanged from auth-api/app/api/static. On 21id.uz it opens the portal, which signs in.

/** `className` sets the width of the box; the button fills it and keeps its proportions. */
export function SignIn({ className, short }: { className: string; short?: boolean }) {
  return (
    <span className={cn('inline-flex shrink-0', className)}>
      <a className={cn('id21-sign-in', short && 'id21-sign-in-2')} href={links.portal} aria-label="Sign in with 21ID">Sign in with 21ID</a>
    </span>
  )
}
