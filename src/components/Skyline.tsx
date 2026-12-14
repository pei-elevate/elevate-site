import { useMemo } from 'react'
import {
  checkPosition,
  layoutSkyline,
  SHAFT_RISE_MS,
  SHAFT_STAGGER_MS,
  SHAFT_WIDTH,
  shaftTop,
  SKYLINE_GEOMETRY as G,
  windowGrid,
} from '../lib/skyline'

/**
 * Hero skyline: every building has an amber elevator shaft rising to its top window row and a ✓ on its roof.
 * With `snow`, roofs and the ground get a layer of snow (Christmas season).
 */
export function Skyline({ className, snow = false }: { className?: string; snow?: boolean }) {
  const shapes = useMemo(
    () =>
      layoutSkyline(G).map((b, i) => {
        const top = shaftTop(b)
        const check = checkPosition(b, G.checkSize, snow ? 11 : undefined)
        const shaftDelay = i * SHAFT_STAGGER_MS
        return (
          <g key={i}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              className="fill-petrol/15 stroke-petrol/30 dark:fill-deep-card dark:stroke-deep-line"
            />
            {windowGrid(b).map((c) => (
              <rect
                key={`${c.x}-${c.y}`}
                x={c.x}
                y={c.y}
                width={c.w}
                height={c.h}
                className="fill-petrol/20 dark:fill-deep-line"
              />
            ))}
            {snow && (
              <rect x={b.x - 3} y={b.y - 5} width={b.w + 6} height={7} rx={3.5} className="fill-white dark:fill-offwhite" />
            )}
            {/* The elevator: from the ground up to the top window row. */}
            <rect
              x={b.shaftX - SHAFT_WIDTH / 2}
              y={top}
              width={SHAFT_WIDTH}
              height={b.y + b.h - top}
              className="shaft-rise fill-accent"
              style={{ animationDelay: `${shaftDelay}ms` }}
            />
            <text
              x={check.x}
              y={check.y}
              textAnchor="middle"
              fontSize={G.checkSize}
              className="hero-check fill-petrol dark:fill-accent"
              style={{ animationDelay: `${shaftDelay + SHAFT_RISE_MS}ms` }}
            >
              ✓
            </text>
          </g>
        )
      }),
    [snow],
  )

  return (
    <svg
      aria-hidden="true"
      viewBox={G.viewBox}
      preserveAspectRatio={G.preserveAspectRatio}
      className={['w-full', className].filter(Boolean).join(' ')}
    >
      <g>{shapes}</g>
      {snow && <rect x={0} y={G.ground - 5} width={G.width} height={5} className="fill-white dark:fill-offwhite" />}
    </svg>
  )
}
