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
import { groundSnowPath, ROOF_SNOW_HEIGHT, roofSnowPath, snowyWindows } from '../lib/snow'

/**
 * Hero skyline: every building has an amber elevator shaft rising to its top window row and a ✓ on its roof.
 * With `snow`, roofs and the ground get a layer of snow (Christmas season).
 */
export function Skyline({ className, snow = false }: { className?: string; snow?: boolean }) {
  const shapes = useMemo(
    () =>
      layoutSkyline(G).map((b, i) => {
        const top = shaftTop(b)
        const windows = windowGrid(b)
        const check = checkPosition(b, G.checkSize, snow ? ROOF_SNOW_HEIGHT + 5 : undefined)
        // Shafts rise left to right across the part of the skyline wide screens show.
        const shaftDelay = Math.round(Math.min(1, Math.max(0, (b.x - (G.width / 2 - 900)) / 1800)) * 14) * SHAFT_STAGGER_MS
        return (
          <g key={i}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              className="fill-petrol/15 stroke-petrol/30 dark:fill-deep-card dark:stroke-deep-line"
            />
            {windows.map((c) => (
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
              <>
                {snowyWindows(windows, i).map((c) => (
                  <rect key={`s${c.x}-${c.y}`} x={c.x} y={c.y} width={c.w} height={c.h} rx={1.5} className="fill-white dark:fill-offwhite" />
                ))}
                <path d={roofSnowPath(b, i)} className="fill-white stroke-petrol/15 dark:fill-offwhite dark:stroke-transparent" strokeWidth={0.8} />
              </>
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
      {snow && <path d={groundSnowPath(G.width, G.ground)} className="fill-white dark:fill-offwhite" />}
    </svg>
  )
}
