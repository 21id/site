// A fixed pseudo-random tile of squares: same page on every load, one DOM pattern for any size.
const SIZE = 18
const squares = Array.from({ length: 16 * 16 }, (_, i) => ({ x: (i % 16) * SIZE, y: Math.floor(i / 16) * SIZE, seed: ((i * 7919 + 131) % 257) / 257 }))
  .filter(square => square.seed > 0.34)

export function PixelField({ id }: { id: string }) {
  return (
    <svg aria-hidden className="pixel-field pointer-events-none absolute inset-0 -z-10 size-full">
      <pattern id={id} width={16 * SIZE} height={16 * SIZE} patternUnits="userSpaceOnUse">
        {squares.map(s => <rect key={`${s.x}-${s.y}`} x={s.x} y={s.y} width={SIZE - 4} height={SIZE - 4} rx="2" fill="currentColor" opacity={(s.seed - 0.3) * 0.6} />)}
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
