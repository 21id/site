import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

const buttons = [[-3, 186, 3, 41.67], [-3, 258.33, 3, 67.67], [-3, 344, 3, 67.67], [433.66, 281.67, 2.67, 107]]

/** A phone around a 402x874 screen, scaled to the width of its box. */
export function Phone({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={box} className="phone">
      <div className="phone-body" style={{ transform: `translate(-50%, -50%) scale(${(width * 1.88) / 905.34})` }}>
        <span className="phone-earpiece" />
        <div className="phone-screen">{children}</div>
        <span className="phone-island" />
        {buttons.map(([left, top, width, height]) => <span key={top} className="phone-button" style={{ left, top, width, height }} />)}
      </div>
    </div>
  )
}
