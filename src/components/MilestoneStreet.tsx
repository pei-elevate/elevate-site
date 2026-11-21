import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { Milestone } from '../data/site'
import {
  checkPosition,
  SHAFT_RISE_MS,
  SHAFT_STAGGER_MS,
  SHAFT_WIDTH,
  shaftTop,
  windowGrid,
  type Building as Facade,
} from '../lib/skyline'
import { buildStreet, TBA, type BuildingState, type StreetBuilding } from '../lib/street'

/* Building geometry in SVG units; the SVG is scaled to the width of its lot. */
const W = 80
const MAX_H = 160
const HEADROOM = 26 // room above the roof for the ✓
const PAD = 4 // room at the sides for the roof cap overhang
const DOOR = { w: 16, h: 22 }
const CHECK_SIZE = 16
/** Stage (tallest building + headroom) height as a multiple of the lot width. */
const STAGE_RATIO = (MAX_H + HEADROOM) / (W + 2 * PAD)

/* Gaps between buildings in a district and between districts, in px. */
const LOT_GAP = 8
const DISTRICT_GAP = 24

const facadeClass: Record<BuildingState, string> = {
  done: 'fill-petrol/15 stroke-petrol/40 group-hover:stroke-accent group-focus-visible:stroke-accent dark:fill-deep-card dark:stroke-deep-line dark:group-hover:stroke-accent dark:group-focus-visible:stroke-accent',
  next: 'fill-transparent stroke-petrol/60 dark:stroke-slate-400',
  future: 'fill-petrol/10 stroke-petrol/30 dark:fill-deep-card dark:stroke-deep-line',
}

const badgeClass: Record<BuildingState, string> = {
  done: 'bg-petrol text-white dark:bg-accent dark:text-deep',
  next: 'border border-dashed border-petrol/70 text-petrol dark:border-slate-300 dark:text-slate-100',
  future: 'bg-slate-200 text-slate-700 dark:bg-deep-card dark:text-slate-300',
}

function BuildingShape({ b, delay }: { b: StreetBuilding; delay: number }) {
  const { state } = b
  const isDone = state === 'done'
  const h = Math.round(b.height * MAX_H)
  const ground = HEADROOM + h
  const f: Facade = { x: 0, y: HEADROOM, w: W, h, shaftX: W / 2 }
  const top = shaftTop(f)
  const doorTop = ground - DOOR.h
  const check = checkPosition(f, CHECK_SIZE, 6)
  // Same windows as the hero skyline, minus any that would overlap the lobby door.
  const doorLeft = f.shaftX - DOOR.w / 2
  const windows = windowGrid(f).filter(
    (c) => c.y + c.h <= doorTop - 2 || c.x + c.w <= doorLeft - 2 || c.x >= doorLeft + DOOR.w + 2,
  )

  return (
    <svg
      aria-hidden="true"
      viewBox={`${-PAD} 0 ${W + 2 * PAD} ${ground}`}
      className={`block h-auto w-full ${state === 'future' ? 'opacity-40' : ''}`}
      overflow="visible"
    >
      <rect
        x={f.x}
        y={f.y}
        width={f.w}
        height={f.h}
        vectorEffect="non-scaling-stroke"
        strokeDasharray={state === 'next' ? '4 3' : undefined}
        className={facadeClass[state]}
      />
      {/* Roof cap */}
      <rect
        x={-PAD + 1}
        y={f.y - 3}
        width={W + 2 * PAD - 2}
        height={5}
        className={
          isDone
            ? 'fill-petrol/50 group-hover:fill-accent group-focus-visible:fill-accent dark:fill-deep-line'
            : state === 'next'
              ? 'fill-petrol/25 dark:fill-slate-500/50'
              : 'fill-petrol/30 dark:fill-deep-line'
        }
      />
      {windows.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={c.w}
          height={c.h}
          className={state === 'next' ? 'fill-petrol/15 dark:fill-slate-500/40' : 'fill-petrol/25 dark:fill-deep-line'}
        />
      ))}
      {/* Elevator shaft: from the lobby door up to the top window row. Lit (amber) once the milestone is done. */}
      <rect
        x={f.shaftX - SHAFT_WIDTH / 2}
        y={top}
        width={SHAFT_WIDTH}
        height={doorTop - top}
        className={isDone ? 'shaft-rise fill-accent' : 'fill-slate-300 dark:fill-slate-500/60'}
        style={isDone ? { animationDelay: `${delay}ms` } : undefined}
      />
      {/* Door */}
      <rect
        x={f.shaftX - DOOR.w / 2}
        y={doorTop}
        width={DOOR.w}
        height={DOOR.h}
        rx={1}
        className={isDone ? 'fill-petrol/60 dark:fill-offwhite/20' : 'fill-petrol/25 dark:fill-deep-line'}
      />
      {isDone && (
        <text
          x={check.x}
          y={check.y}
          textAnchor="middle"
          fontSize={CHECK_SIZE}
          className="hero-check fill-petrol dark:fill-accent"
          style={{ animationDelay: `${delay + SHAFT_RISE_MS}ms` }}
        >
          ✓
        </text>
      )}
    </svg>
  )
}

function Caption({ b }: { b: StreetBuilding }) {
  const { milestone: m, state } = b
  return (
    <div className="mt-3">
      <span
        className={`inline-block rounded-md px-2 py-0.5 text-sm font-semibold tracking-wide tabular-nums ${badgeClass[state]}`}
      >
        {m.code}
      </span>
      <p
        className={`mt-2 text-base leading-snug font-semibold break-words hyphens-auto xl:text-lg ${
          state === 'done' ? 'text-petrol dark:text-offwhite' : 'text-slate-700 dark:text-slate-200'
        }`}
      >
        {b.title}
      </p>
      {state !== 'future' && (
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {state === 'next' && b.date !== TBA ? `Presentation on ${b.date}` : b.date}
        </p>
      )}
      {state === 'done' && (
        <p className="mt-2 text-sm font-semibold text-petrol dark:text-accent">
          View{' '}
          <span
            aria-hidden="true"
            className="inline-block motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
          >
            →
          </span>
        </p>
      )}
    </div>
  )
}

function StreetLot({ b, delay }: { b: StreetBuilding; delay: number }) {
  const { milestone: m, state } = b
  const building = (
    <div className="flex flex-col justify-end" style={{ height: `calc(var(--lot) * ${STAGE_RATIO})` }}>
      <div
        className={
          state === 'done'
            ? 'motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-focus-visible:-translate-y-0.5'
            : undefined
        }
      >
        <BuildingShape b={b} delay={delay} />
      </div>
    </div>
  )

  if (state === 'done') {
    return (
      <Link
        to={`/milestones/${m.id}`}
        className="group block w-full cursor-pointer rounded-lg focus-visible:outline-offset-4! focus-visible:outline-petrol! dark:focus-visible:outline-accent!"
      >
        {building}
        <Caption b={b} />
      </Link>
    )
  }
  return (
    <div
      role="group"
      aria-label={`${m.label}: ${b.title}, ${state === 'next' ? 'next milestone' : 'planned'}`}
      className="w-full"
    >
      {building}
      <Caption b={b} />
    </div>
  )
}

const arrow = (
  <div aria-hidden="true" className="relative h-3 text-petrol/60 dark:text-slate-400">
    <span className="absolute inset-x-0 top-1/2 right-1 h-px -translate-y-1/2 bg-current" />
    <svg viewBox="0 0 8 12" className="absolute top-0 right-0 h-3 w-2" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M1 1l6 5-6 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
)

/**
 * The milestones as a street of buildings, grouped in districts by phase. Every lot has the same
 * width (--lot): two per row on phones, four on tablets, all of them in one row from lg up.
 */
export function MilestoneStreet({ milestones }: { milestones: Milestone[] }) {
  const districts = buildStreet(milestones)
  const lots = districts.reduce((n, d) => n + d.buildings.length, 0)
  const rowGaps = (lots - districts.length) * LOT_GAP + (districts.length - 1) * DISTRICT_GAP
  let doneIndex = 0
  return (
    <div className="@container pt-2">
      <div
        className="[--lot:calc((100cqw-24px)/2)] sm:[--lot:calc((100cqw-72px)/4)] lg:[--lot:calc((100cqw-var(--row-gaps))/var(--lots))]"
        style={{ '--row-gaps': `${rowGaps}px`, '--lots': lots } as CSSProperties}
      >
        <div className="flex flex-wrap gap-y-12" style={{ columnGap: DISTRICT_GAP }}>
          {districts.map((d) => (
            <section key={d.phase} aria-label={`${d.phase} phase`} className="flex flex-col">
              <ul className="flex max-w-[calc(var(--lot)*2+8px)] flex-wrap gap-y-10 sm:max-w-none" style={{ columnGap: LOT_GAP }}>
                {d.buildings.map((b) => (
                  <li key={b.milestone.id} className="relative flex" style={{ width: 'var(--lot)' }}>
                    {/* Ground line, running under the lot and half of each neighbouring gap. */}
                    <span
                      aria-hidden="true"
                      className="absolute h-px bg-petrol/40 dark:bg-deep-line"
                      style={{ top: `calc(var(--lot) * ${STAGE_RATIO})`, left: -LOT_GAP / 2, right: -LOT_GAP / 2 }}
                    />
                    <StreetLot b={b} delay={b.state === 'done' ? doneIndex++ * SHAFT_STAGGER_MS : 0} />
                  </li>
                ))}
              </ul>
              <p className="mt-auto w-0 min-w-full pt-6 text-sm font-semibold tracking-widest whitespace-nowrap text-slate-600 uppercase dark:text-slate-300">
                {d.phase}
              </p>
              {/* Below lg the districts wrap, so each one carries its own stretch of the time arrow. */}
              <div className="mt-2 lg:hidden">{arrow}</div>
            </section>
          ))}
        </div>
        {/* From lg up: one arrow under all the phases, time running left to right. */}
        <div className="mt-2 hidden lg:block">{arrow}</div>
      </div>
    </div>
  )
}
