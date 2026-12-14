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

/** Bulb colours: warm amber (brand accent), red, green and icy blue. */
const BULBS = ['#ffc857', '#ef5a4c', '#3fbf7f', '#6cc4f5']
const SWAG = 64
const SWAGS = 44

/**
 * A string of glass bulbs hanging from a drooping wire under the navbar. Each swag is a small SVG
 * so bulbs keep their shape at every width; bulbs glow in their own colour and twinkle out of step.
 */
export function FairyLights() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full flex h-9 overflow-hidden">
      {Array.from({ length: SWAGS }, (_, i) => {
        const color = BULBS[i % BULBS.length]
        return (
          <svg key={i} width={SWAG * 1.25} height={35} viewBox={`0 0 ${SWAG} 28`} className="shrink-0">
            <path d={`M0 1 Q${SWAG / 2} 13 ${SWAG} 1`} className="fill-none stroke-petrol/50 dark:stroke-slate-500" strokeWidth="1.2" />
            <g className="fairy-light" style={{ animationDelay: `${(i * 0.37) % 2.2}s`, filter: `drop-shadow(0 0 4px ${color})` }}>
              <rect x={SWAG / 2 - 2.5} y={6} width={5} height={4} rx={1} className="fill-slate-600 dark:fill-slate-400" />
              <path
                d={`M${SWAG / 2} 9.5 C${SWAG / 2 + 5} 12 ${SWAG / 2 + 5.5} 19 ${SWAG / 2} 24 C${SWAG / 2 - 5.5} 19 ${SWAG / 2 - 5} 12 ${SWAG / 2} 9.5 Z`}
                fill={color}
              />
              <ellipse cx={SWAG / 2 - 1.6} cy={15} rx={1.1} ry={2.4} fill="white" opacity={0.55} />
            </g>
          </svg>
        )
      })}
    </div>
  )
}
