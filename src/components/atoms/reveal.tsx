import { useLayoutEffect, useRef, type ComponentProps } from 'react'
import { reducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Slides content in when it first scrolls into view. Without JS or with reduced motion it is just there. */
export function Reveal({ delay = 0, className, style, ...props }: ComponentProps<'div'> & { delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = ref.current!
    if (reducedMotion() || node.getBoundingClientRect().top < innerHeight) return
    node.classList.add('reveal-wait')
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
      node.classList.remove('reveal-wait')
      observer.disconnect()
    }, { rootMargin: '0px 0px -8% 0px' })
    observer.observe(node)
    return () => { observer.disconnect(); node.classList.remove('reveal-wait') }
  }, [])
  return <div ref={ref} className={cn('reveal', className)} style={{ transitionDelay: `${delay}ms`, ...style }} {...props} />
}
