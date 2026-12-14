import type { CSSProperties } from 'react'

/** Deterministic pseudo-random value in [0, 1) for flake/light `i`, so renders stay stable. */
const rand = (i: number, salt: number) => ((Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453) % 1 + 1) % 1

const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  left: rand(i, 1) * 100,
  size: 3 + rand(i, 2) * 4,
  duration: 9 + rand(i, 3) * 9,
  delay: -rand(i, 4) * 18,
  drift: (rand(i, 5) - 0.5) * 60,
  opacity: 0.45 + rand(i, 6) * 0.45,
}))

/** Gentle snowfall over the hero. Hidden for reduced motion (see `.snowflake` in index.css). */
export function Snowfall() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snowflake absolute -top-4 rounded-full bg-white shadow-[0_0_0_1px_rgba(15,76,92,0.18)] dark:bg-offwhite dark:shadow-[0_0_6px_rgba(255,255,255,0.6)]"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              '--snow-opacity': f.opacity,
              '--snow-drift': `${f.drift}px`,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

const LIGHT_COLORS = ['bg-accent', 'bg-[#e05a47]', 'bg-[#3fae7a]', 'bg-[#6cb4ee]']

/** A string of fairy lights hanging along the bottom edge of the navbar. */
export function FairyLights() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-2 h-4 overflow-hidden">
      <svg className="absolute inset-x-0 top-0 h-3 w-full" preserveAspectRatio="none" viewBox="0 0 100 10">
        <path d="M0 2 Q 5 8 10 2 T 20 2 T 30 2 T 40 2 T 50 2 T 60 2 T 70 2 T 80 2 T 90 2 T 100 2" className="fill-none stroke-petrol/40 dark:stroke-offwhite/30" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-0 top-0 flex justify-around">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className={`fairy-light mt-1.5 block size-2 rounded-full ${LIGHT_COLORS[i % LIGHT_COLORS.length]} ${i % 2 ? 'hidden sm:block' : ''}`}
            style={{ animationDelay: `${(i % 6) * 0.35}s` }}
          />
        ))}
      </div>
    </div>
  )
}
