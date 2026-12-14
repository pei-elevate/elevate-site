/** A box in hero coordinates (px from the hero's top-left corner). */
export interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

export interface RouteInput {
  /** Hero width. */
  width: number
  /** Tight box around the headline and subtitle text. */
  text: Box
  /** Highest point of any visible roof, its snow or its ✓. */
  roofTop: number
  /** Size of the sleigh drawing. */
  sleigh: { w: number; h: number }
}

export interface Point {
  x: number
  y: number
}

export interface Route {
  /** Whether the hero has room for the sleigh to pass between the text and the rooftops. */
  ok: boolean
  /** Anchor points the sleigh's centre passes through, left to right. */
  points: Point[]
  /** SVG/CSS path through the points. */
  d: string
}

const GAP = 12

/**
 * Cubic segment `i - 1 → i` of a Catmull-Rom spline through the anchors, so the heading turns
 * smoothly through every anchor instead of levelling out at each one.
 */
function segment(points: Point[], i: number) {
  const a = points[i - 1]
  const b = points[i]
  const before = points[i - 2] ?? a
  const after = points[i + 1] ?? b
  return {
    a,
    c1: { x: a.x + (b.x - before.x) / 6, y: a.y + (b.y - before.y) / 6 },
    c2: { x: b.x - (after.x - a.x) / 6, y: b.y - (after.y - a.y) / 6 },
    b,
  }
}

/**
 * Positions along the route with the sleigh's heading, `steps` per segment. The sleigh points where
 * it's going (CSS `offset-rotate: auto`), so the heading is part of how much room it takes.
 */
export function sampleRoute(points: Point[], steps = 40): (Point & { angle: number })[] {
  const out: (Point & { angle: number })[] = []
  for (let i = 1; i < points.length; i++) {
    const { a, c1, c2, b } = segment(points, i)
    for (let s = 0; s <= steps; s++) {
      const t = s / steps
      const u = 1 - t
      const x = u ** 3 * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t ** 3 * b.x
      const y = u ** 3 * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t ** 3 * b.y
      const dx = 3 * u * u * (c1.x - a.x) + 6 * u * t * (c2.x - c1.x) + 3 * t * t * (b.x - c2.x)
      const dy = 3 * u * u * (c1.y - a.y) + 6 * u * t * (c2.y - c1.y) + 3 * t * t * (b.y - c2.y)
      out.push({ x, y, angle: Math.atan2(dy, dx) })
    }
  }
  return out
}

/** Whether the sleigh, tilted to its heading, touches the text or the roofs anywhere on the route. */
export function routeTouches(points: Point[], { text, roofTop, sleigh }: RouteInput): boolean {
  const hw = sleigh.w / 2
  const hh = sleigh.h / 2
  return sampleRoute(points).some(({ x, y, angle }) => {
    const c = Math.abs(Math.cos(angle))
    const s = Math.abs(Math.sin(angle))
    const ex = hw * c + hh * s
    const ey = hw * s + hh * c
    const hitsText = x + ex > text.left && x - ex < text.right && y - ey < text.bottom && y + ey > text.top
    return hitsText || y + ey > roofTop
  })
}

/**
 * The route for a clearance `m` above and below the waves, with each wave segment no steeper than
 * `steep` (rise over run of its anchors), so the tilted sleigh doesn't swing its ends into anything.
 */
function build({ width: W, text, roofTop, sleigh }: RouteInput, m: number, steep: number) {
  const halfW = sleigh.w / 2
  const halfH = sleigh.h / 2
  const under = text.bottom + halfH + GAP + m
  const low = roofTop - halfH - GAP - m
  const mid = (under + low) / 2
  const lift = (f: number) => under + (low - under) * f
  const top = halfH + 40
  const roomLeft = text.left >= sleigh.w + 40
  const roomRight = W - text.right >= sleigh.w + 40
  const clearLeft = Math.min(text.left - halfW - GAP - 30, W * 0.14)
  const points: Point[] = [
    { x: -halfW - 30, y: roomLeft ? text.top + (text.bottom - text.top) * 0.3 : mid },
    { x: clearLeft, y: roomLeft ? under : mid },
    { x: W * 0.27, y: low },
    { x: W * 0.41, y: lift(0.3) },
    { x: W * 0.52, y: low },
    { x: W * 0.64, y: lift(0.25) },
    { x: W * 0.77, y: lift(0.35) },
    // Right of the text the sky is open: level up to the text's height first, then climb out.
    { x: W * 0.86, y: roomRight ? Math.min(under, text.bottom) : mid },
    { x: W * 0.97, y: roomRight ? top + 30 : mid },
    { x: W + halfW + 30, y: roomRight ? top : mid },
  ]
  // Soften the dive and the waves under the text (segments 1→2 … 5→6); the entry and the final
  // climb happen in open sky and keep their swoop.
  for (let i = 2; i <= 6; i++) {
    const prev = points[i - 1]
    const max = steep * (points[i].x - prev.x)
    points[i].y = prev.y + Math.max(-max, Math.min(max, points[i].y - prev.y))
  }
  return { points, room: low - under }
}

/**
 * The route the team drew: Santa comes in high on the left, dives below the headline, rides a few
 * waves between the text and the rooftops, then climbs steeply out at the top right. Where the
 * text leaves no room beside it (phones), the high start/finish is replaced by the middle of the
 * free band. The waves are as deep as possible while the tilted sleigh stays clear of everything;
 * with no room for waves it flies level through the band.
 */
export function santaRoute(input: RouteInput): Route {
  // Prefer the deepest, steepest waves that still keep the tilted sleigh clear of everything.
  let best: Point[] | null = null
  search: for (let steep = 0.5; steep >= 0.1; steep -= 0.05) {
    for (let m = 0; m <= input.sleigh.h; m += 4) {
      const { points, room } = build(input, m, steep)
      if (room < 0) break
      if (!routeTouches(points, input)) {
        best = points
        break search
      }
    }
  }
  // No room for waves: fly level through the middle of the free band, if there is one.
  if (!best) {
    const { w, h } = input.sleigh
    const y = (input.text.bottom + input.roofTop) / 2
    const level = [-w / 2 - 30, input.width * 0.5, input.width + w / 2 + 30].map((x) => ({ x, y }))
    if (y - h / 2 - GAP > input.text.bottom && y + h / 2 + GAP < input.roofTop) best = level
  }
  const points = best ?? build(input, 0, 0.1).points
  let d = `M${r(points[0].x)} ${r(points[0].y)}`
  for (let i = 1; i < points.length; i++) {
    const { c1, c2, b } = segment(points, i)
    d += ` C${r(c1.x)} ${r(c1.y)} ${r(c2.x)} ${r(c2.y)} ${r(b.x)} ${r(b.y)}`
  }
  return { ok: best !== null, points, d }
}

const r = (n: number) => Math.round(n * 10) / 10
