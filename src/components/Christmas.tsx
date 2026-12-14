import { useEffect, useRef, type CSSProperties } from 'react'
import { santaRoute } from '../lib/santaRoute'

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

/**
 * A reindeer in mid-gallop, facing right, in a 100×75 box. Legs swing, the body bounces and the
 * head nods; `phase` offsets the cycle so a team doesn't move in lockstep. The lead one gets
 * Rudolph's glowing nose.
 */
function Reindeer({ x, y = 0, rudolph = false, phase = 0 }: { x: number; y?: number; rudolph?: boolean; phase?: number }) {
  const delay = { animationDelay: `${-phase}s` }
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="santa-gallop" style={delay}>
        <path className="santa-legs-back" style={delay} d="M20 55 L7 63 L3 60 M26 57 L19 71" fill="none" stroke="#6b4527" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
        <path className="santa-legs-front" style={delay} d="M62 54 L76 62 L82 59 M57 57 L66 71" fill="none" stroke="#6b4527" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
        <path className="santa-tail" style={delay} d="M8 47 L1 42" stroke="#9a6a43" strokeWidth={4} strokeLinecap="round" />
        <path d="M9 50 C9 40 22 36 40 37 C57 38 67 40 71 46 C73 53 64 59 47 60 C29 61 11 58 9 50 Z" fill="#9a6a43" />
        <path d="M22 56 C34 60 52 59 63 53" fill="none" stroke="#c99b6d" strokeWidth={3} strokeLinecap="round" />
        <g className="santa-head" style={delay}>
          <path d="M60 43 C65 34 70 26 74 19 L84 22 C80 30 75 38 71 47 Z" fill="#9a6a43" />
          <ellipse cx={85} cy={20} rx={10} ry={6.5} transform="rotate(-12 85 20)" fill="#9a6a43" />
          <path d="M79 15 L73 9 L81 12 Z" fill="#7d5233" />
          <path d="M80 13 C78 6 75 2 70 0 M76.5 7 L70.5 5.5 M85 12 C87 5 91 2 96 0 M88 6.5 L94 7" fill="none" stroke="#6b4527" strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={87} cy={18} r={1.4} fill="#2b1d14" />
          <circle
            className={rudolph ? 'santa-nose' : undefined}
            cx={95}
            cy={22}
            r={rudolph ? 3.2 : 2.4}
            fill={rudolph ? '#ff3b30' : '#3b2416'}
            style={rudolph ? { filter: 'drop-shadow(0 0 5px #ff3b30)' } : undefined}
          />
        </g>
        <path d="M61 42 Q66 47 71 44" fill="none" stroke="#c9a227" strokeWidth={3} />
        <circle className="santa-bell" style={delay} cx={66} cy={48} r={2.6} fill="#f2c14e" />
      </g>
    </g>
  )
}

const GIFT_COLORS: [string, string][] = [
  ['#3fbf7f', '#f2c14e'],
  ['#ef5a4c', '#ffffff'],
  ['#6cc4f5', '#ffffff'],
  ['#f2c14e', '#ef5a4c'],
]

/** A small wrapped present (18×18) as SVG markup, for presents created outside React. */
function giftSvg([box, ribbon]: [string, string]) {
  return `<svg width="18" height="18" viewBox="0 0 18 18" style="filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))"><rect x="1" y="5" width="16" height="12" rx="1.5" fill="${box}"/><rect x="0" y="4" width="18" height="4" rx="1" fill="${box}" stroke="rgba(0,0,0,.12)"/><path d="M9 4v13M0 6h18" stroke="${ribbon}" stroke-width="2"/><path d="M9 4C7 0 3 1 5 4M9 4c2-4 6-3 4 0" fill="none" stroke="${ribbon}" stroke-width="1.6"/></svg>`
}

/** Tight box around the glyphs of an element's text nodes (not the full width of its block children). */
function textBox(el: Element) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  let box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity }
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    range.selectNodeContents(node)
    const r = range.getBoundingClientRect()
    box = { left: Math.min(box.left, r.left), right: Math.max(box.right, r.right), top: Math.min(box.top, r.top), bottom: Math.max(box.bottom, r.bottom) }
  }
  return box
}

/**
 * Santa's sleigh and two reindeer flying along the route the team drew (see santaRoute): in high on
 * the left, under the headline, a few waves above the rooftops, out high on the right. The route is
 * rebuilt from the real positions of the text and the roofs whenever the hero resizes, and the
 * sleigh stays home when there is no room. Hidden for reduced motion (see `.santa` in index.css).
 */
export function SantaSleigh() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const hero = el?.parentElement
    const art = el?.firstElementChild as SVGSVGElement | null
    if (!el || !hero || !art) return
    const update = () => {
      const origin = hero.getBoundingClientRect()
      const h1 = hero.querySelector('h1')
      const p = hero.querySelector('p')
      const skyline = hero.querySelector(':scope > svg')
      if (!h1 || !p || !skyline) return
      const a = textBox(h1)
      const b = textBox(p)
      const visible = [...skyline.querySelectorAll('path, text')]
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.right > origin.left && r.left < origin.right)
      const roofTop = Math.min(...visible.map((r) => r.top)) - origin.top
      const route = santaRoute({
        width: origin.width,
        text: {
          left: Math.min(a.left, b.left) - origin.left,
          right: Math.max(a.right, b.right) - origin.left,
          top: a.top - origin.top,
          bottom: b.bottom - origin.top,
        },
        roofTop,
        sleigh: { w: art.clientWidth, h: art.clientHeight },
      })
      el.style.offsetPath = `path('${route.d}')`
      el.style.visibility = route.ok ? '' : 'hidden'
      groundY = roofTop
    }
    let groundY = Infinity
    const observer = new ResizeObserver(update)
    observer.observe(hero)
    // Fonts and the hero's entrance animation shift the text a little after the first paint.
    const late = window.setTimeout(update, 1200)
    update()

    // Every so often while flying over the page, a present drops from the sack and tumbles down,
    // fading out before it reaches the rooftops.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let count = 0
    const drop = () => {
      if (reduced.matches || el.style.visibility === 'hidden' || document.hidden) return
      const origin = hero.getBoundingClientRect()
      const sleigh = el.getBoundingClientRect()
      const x = sleigh.left + sleigh.width * 0.12 - origin.left
      const y = sleigh.top + sleigh.height * 0.35 - origin.top
      if (x < 20 || x > origin.width - 20) return
      const fall = groundY - 30 - y
      if (fall < 60) return
      const gift = document.createElement('div')
      gift.className = 'pointer-events-none absolute'
      gift.style.left = `${x - 9}px`
      gift.style.top = `${y - 9}px`
      gift.innerHTML = giftSvg(GIFT_COLORS[count++ % GIFT_COLORS.length])
      gift.setAttribute('aria-hidden', 'true')
      hero.appendChild(gift)
      const spin = (count % 2 ? 1 : -1) * (160 + Math.random() * 200)
      gift
        .animate(
          [
            { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
            { transform: `translate(${-20 - Math.random() * 30}px, ${fall * 0.8}px) rotate(${spin * 0.8}deg)`, opacity: 1, offset: 0.8 },
            { transform: `translate(${-30 - Math.random() * 30}px, ${fall}px) rotate(${spin}deg)`, opacity: 0 },
          ],
          { duration: 1100 + fall * 2.2, easing: 'cubic-bezier(0.45, 0, 0.8, 0.6)' },
        )
        .finished.finally(() => gift.remove())
    }
    const timer = window.setInterval(drop, 1400)

    return () => {
      observer.disconnect()
      window.clearTimeout(late)
      window.clearInterval(timer)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="santa pointer-events-none absolute top-0 left-0">
      <svg viewBox="0 0 340 100" className="block w-[220px] sm:w-[300px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.25)]">
        <defs>
          <linearGradient id="sleigh-red" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e8493d" />
            <stop offset="1" stopColor="#a8241c" />
          </linearGradient>
        </defs>
        {/* Reins */}
        <path className="santa-reins" d="M106 60 C150 70 175 62 214 56 M180 63 C220 68 250 60 290 56" fill="none" stroke="#c9a227" strokeWidth={1.6} />
        <Reindeer x={150} y={14} phase={0.22} />
        <Reindeer x={236} y={8} rudolph />
        {/* Sparkles trailing behind the sleigh */}
        {[
          [6, 70, 0],
          [2, 52, 0.4],
          [10, 34, 0.8],
        ].map(([cx, cy, d]) => (
          <path key={cy} className="santa-sparkle" style={{ animationDelay: `${d}s` }} d={`M${cx} ${cy - 4} L${cx + 1.2} ${cy - 1.2} L${cx + 4} ${cy} L${cx + 1.2} ${cy + 1.2} L${cx} ${cy + 4} L${cx - 1.2} ${cy + 1.2} L${cx - 4} ${cy} L${cx - 1.2} ${cy - 1.2} Z`} fill="#fff6c9" />
        ))}
        <g className="santa-rock">
        {/* Sack with presents */}
        <path d="M20 46 C13 31 19 17 32 17 C44 17 50 30 46 46 Z" fill="#7a4e2d" />
        <rect x={24} y={8} width={11} height={11} rx={1.5} fill="#3fbf7f" />
        <path d="M29.5 8 L29.5 19 M24 13.5 L35 13.5" stroke="#f2c14e" strokeWidth={1.6} />
        <rect x={35} y={12} width={10} height={8} rx={1.5} fill="#6cc4f5" />
        <path d="M40 12 L40 20" stroke="#ffffff" strokeWidth={1.4} />
        {/* Santa */}
        <g className="santa-body">
        <g className="santa-arm">
          <path d="M78 33 C86 27 91 19 93 12" fill="none" stroke="#d6342c" strokeWidth={7} strokeLinecap="round" />
          <circle cx={94} cy={10} r={4.2} fill="#ffffff" />
        </g>
        <path d="M46 54 C44 37 52 27 64 27 C76 27 84 37 82 54 Z" fill="#d6342c" />
        <rect x={46} y={45} width={36} height={5} fill="#2b1d14" />
        <rect x={60} y={44.5} width={8} height={6} rx={1} fill="none" stroke="#f2c14e" strokeWidth={1.6} />
        <circle cx={64} cy={19} r={9} fill="#f6d0b1" />
        <circle cx={58.5} cy={21} r={2} fill="#f2a6a0" />
        <circle cx={69.5} cy={21} r={2} fill="#f2a6a0" />
        <circle cx={61} cy={17} r={1.1} fill="#2b1d14" />
        <circle cx={67} cy={17} r={1.1} fill="#2b1d14" />
        <path d="M54 20 C54 32 59 38 64 38 C69 38 74 32 74 20 C70 25 58 25 54 20 Z" fill="#ffffff" />
        <path d="M58 23 Q64 27 70 23 Q64 25.5 58 23 Z" fill="#ffffff" stroke="#e6e6e6" strokeWidth={0.6} />
        <path d="M54 14 C54 2 67 -2 77 4 C81 7 83 11 85 16 L80 17 C78 13 76 11 74 11 L74 14 Z" fill="#d6342c" />
        <rect x={53} y={11} width={23} height={5.5} rx={2.75} fill="#ffffff" />
        <circle cx={85.5} cy={16.5} r={3.6} fill="#ffffff" />
        </g>
        {/* Sleigh */}
        <path d="M14 53 C12 45 20 41 30 43 L92 47 C104 48 110 55 108 65 L104 80 C102 85 98 87 92 87 L30 87 C20 87 14 79 14 71 Z" fill="url(#sleigh-red)" />
        <path d="M18 61 C40 63 80 65 106 65" fill="none" stroke="#f2c14e" strokeWidth={2.6} />
        <path d="M30 74 C36 68 44 68 48 74 C44 79 36 79 30 74 Z" fill="#f2c14e" opacity={0.85} />
        <path d="M30 87 L25 94 M86 87 L90 94" stroke="#b8912a" strokeWidth={3} strokeLinecap="round" />
        <path d="M6 94 L104 94 C117 94 121 83 113 77 C108 73 103 77 106 81" fill="none" stroke="#d4af37" strokeWidth={3.6} strokeLinecap="round" />
        </g>
      </svg>
    </div>
  )
}
