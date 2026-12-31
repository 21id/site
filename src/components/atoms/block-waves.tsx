import { useEffect, useRef } from 'react'

/* Three rows of columns, back to front: block size, wave line and height (share of the box), speed, alpha.
   The alphas keep body text at AA even where all three overlap (light 0.23, dark 0.34 in total). */
const layers = [
  { size: 13, level: 0.56, amp: 0.07, speed: 0.35, light: 0.06, dark: 0.09 },
  { size: 20, level: 0.69, amp: 0.08, speed: -0.5, light: 0.08, dark: 0.13 },
  { size: 30, level: 0.83, amp: 0.07, speed: 0.7, light: 0.11, dark: 0.17 },
]
const SLANT = 0.21 // of a block's height: the lean of the bar under the logo

/** Blue waves built from slanted blocks, behind the content. The pointer lifts the columns under it. */
export function BlockWaves() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = typeof CanvasRenderingContext2D === 'undefined' ? null : canvas.getContext('2d')
    if (!ctx) return
    const root = document.documentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const rgb = getComputedStyle(canvas).color.match(/[\d.]+/g)!.slice(0, 3).join(' ')
    let width = 0, height = 0, time = 4, last = 0, frame = 0, visible = false
    let fills: CanvasGradient[] = []
    // x, y follow the target; lift fades in and out.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, lift: 0, target: 0 }

    // Wide screens have the text on the left: the waves are stronger only to the right of it.
    function paint() {
      const dark = root.classList.contains('dark')
      fills = layers.map(layer => {
        const alpha = dark ? layer.dark : layer.light
        const fill = ctx!.createLinearGradient(0, 0, width, 0)
        fill.addColorStop(0.46, `rgb(${rgb} / ${alpha})`)
        fill.addColorStop(0.66, `rgb(${rgb} / ${width < 1024 ? alpha : alpha * 1.9})`)
        return fill
      })
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height)
      const narrow = width < 640
      const scale = narrow ? 0.7 : 1
      layers.forEach((layer, depth) => {
        const size = layer.size * scale
        const step = size * 1.22
        const lean = size * SLANT
        ctx!.beginPath()
        for (let i = -1; i * step < width; i++) {
          const x = i * step
          const phase = x / (170 + depth * 90) + time * layer.speed
          let top = height * (layer.level - (narrow ? 0.09 : 0) + layer.amp * (Math.sin(phase) + 0.5 * Math.sin(phase * 2.3 + depth * 2)))
          const near = Math.exp(-(((x - pointer.x) / 110) ** 2) - ((top - pointer.y) / 260) ** 2)
          top -= near * pointer.lift * (18 + depth * 14)
          // Every few columns a loose block floats over the crest, like spray.
          if ((i * 7 + depth * 3) % 11 === 0) block(x, top - step * (1.6 + 0.5 * Math.sin(time + i)), size * 0.7, lean * 0.7)
          for (let y = top; y < height; y += step) block(x - (y - top) * SLANT, y, size, lean)
        }
        ctx!.fillStyle = fills[depth]
        ctx!.fill()
      })
    }

    function block(x: number, y: number, size: number, lean: number) {
      ctx!.moveTo(x + lean, y)
      ctx!.lineTo(x + lean + size, y)
      ctx!.lineTo(x + size, y + size)
      ctx!.lineTo(x, y + size)
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      const delta = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      time += delta
      const ease = 1 - Math.exp(-delta * 6)
      pointer.x += (pointer.tx - pointer.x) * ease
      pointer.y += (pointer.ty - pointer.y) * ease
      pointer.lift += (pointer.target - pointer.lift) * ease
      draw()
    }

    /** Run only while on screen, in a visible tab, with motion allowed. */
    function update() {
      const run = visible && !document.hidden && !still.matches
      if (run && !frame) { last = 0; frame = requestAnimationFrame(tick) }
      if (!run) { cancelAnimationFrame(frame); frame = 0 }
      if (still.matches) { pointer.lift = 0; if (width) draw() }
    }

    function resize() {
      const ratio = Math.min(devicePixelRatio || 1, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx!.scale(ratio, ratio)
      paint()
      draw()
    }

    function move(event: PointerEvent) {
      if (!frame) return
      const box = canvas.getBoundingClientRect()
      pointer.tx = event.clientX - box.left
      pointer.ty = event.clientY - box.top
      if (!pointer.lift) { pointer.x = pointer.tx; pointer.y = pointer.ty }
      pointer.target = event.clientY < box.bottom ? 1 : 0
    }
    const leave = () => { pointer.target = 0 }

    const size = new ResizeObserver(resize)
    size.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
    seen.observe(canvas)
    const theme = new MutationObserver(() => { paint(); draw() })
    theme.observe(root, { attributeFilter: ['class'] })
    document.addEventListener('visibilitychange', update)
    still.addEventListener('change', update)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointercancel', leave)
    root.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      seen.disconnect()
      theme.disconnect()
      document.removeEventListener('visibilitychange', update)
      still.removeEventListener('change', update)
      removeEventListener('pointermove', move)
      removeEventListener('pointercancel', leave)
      root.removeEventListener('pointerleave', leave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full text-(--id21-blue)" />
}
