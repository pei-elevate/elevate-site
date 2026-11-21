import { useEffect, useRef } from 'react'
import type { Feature } from '../data/site'
import { floorLabels } from '../lib/floors'

/** Features as the floors of a building: top floor first, ground floor (G) last. */
export function FeatureFloors({ features }: { features: Feature[] }) {
  const labels = floorLabels(features.length)
  const floorRefs = useRef<(HTMLLIElement | null)[]>([])

  // The floor whose centre is closest to the viewport centre is the active one.
  // Written straight to the DOM (data-active) so scrolling never re-renders React.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const update = () => {
      frame = 0
      const mid = window.innerHeight / 2
      let best: HTMLLIElement | null = null
      let bestDist = Infinity
      for (const el of floorRefs.current) {
        if (!el) continue
        const r = el.getBoundingClientRect()
        const dist = Math.abs(r.top + r.height / 2 - mid)
        if (dist < bestDist) {
          bestDist = dist
          best = el
        }
      }
      for (const el of floorRefs.current) {
        if (!el) continue
        if (el === best) el.setAttribute('data-active', '')
        else el.removeAttribute('data-active')
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [features.length])

  return (
    <ol className="relative">
      {/* Elevator shaft running through the floor labels (label is size-12, so centre = 1.5rem). */}
      <span
        aria-hidden="true"
        className="absolute top-6 bottom-6 left-6 w-px -translate-x-1/2 bg-petrol/25 dark:bg-offwhite/20"
      />
      {features.map((f, i) => (
        <li
          key={f.title}
          ref={(el) => {
            floorRefs.current[i] = el
          }}
          className="group/floor relative flex items-start gap-5 py-5 sm:gap-8 sm:py-7"
        >
          <span
            aria-hidden="true"
            className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border-2 border-petrol bg-white font-display text-lg font-semibold text-petrol motion-safe:transition-[box-shadow,border-color] motion-safe:duration-300 group-data-active/floor:border-accent group-data-active/floor:ring-4 group-data-active/floor:ring-accent/40 dark:border-offwhite/60 dark:bg-deep dark:text-offwhite dark:group-data-active/floor:border-accent dark:group-data-active/floor:text-accent"
          >
            {labels[i]}
          </span>
          <div className="min-w-0 pt-1.5">
            <h3 className="font-display text-xl leading-tight font-semibold tracking-tight text-petrol sm:text-2xl dark:text-offwhite">
              <span className="sr-only">Floor {labels[i]}: </span>
              {f.title}
            </h3>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-700 dark:text-slate-300">{f.description}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
