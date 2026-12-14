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

export interface Route {
  /** Whether the hero has room for the sleigh to pass between the text and the rooftops. */
  ok: boolean
  /** Anchor points the sleigh's centre passes through, left to right. */
  points: { x: number; y: number }[]
  /** SVG/CSS path through the points. */
  d: string
}

const GAP = 14

/**
 * The route the team drew: Santa comes in high on the left, dives below the headline, rides a few
 * waves between the text and the rooftops, then climbs steeply out at the top right. Where the
 * text leaves no room beside it (phones), the high start/finish is replaced by the middle of the
 * free band. Every segment is a cubic with flat tangents at both ends, so the curve never goes
 * higher or lower than its anchors — the sleigh stays clear of the text and the roofs.
 */
export function santaRoute({ width: W, text, roofTop, sleigh }: RouteInput): Route {
  const halfW = sleigh.w / 2
  const halfH = sleigh.h / 2
  const under = text.bottom + halfH + GAP
  const low = roofTop - halfH - GAP
  const ok = low >= under
  const mid = (under + low) / 2
  const lift = (f: number) => under + (low - under) * f
  const top = halfH + 40
  const roomLeft = text.left >= sleigh.w + 40
  const roomRight = W - text.right >= sleigh.w + 40
  const offLeft = -halfW - 30
  const offRight = W + halfW + 30
  const clearLeft = Math.min(text.left - halfW - GAP, W * 0.14)

  const points = [
    { x: offLeft, y: roomLeft ? text.top + (text.bottom - text.top) * 0.3 : mid },
    { x: clearLeft, y: roomLeft ? under : mid },
    { x: W * 0.27, y: low },
    { x: W * 0.41, y: lift(0.3) },
    { x: W * 0.54, y: low },
    { x: W * 0.66, y: lift(0.25) },
    { x: W * 0.79, y: lift(0.8) },
    { x: W * 0.93, y: roomRight ? top + 30 : mid },
    { x: offRight, y: roomRight ? top : mid },
  ]

  let d = `M${r(points[0].x)} ${r(points[0].y)}`
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const k = (b.x - a.x) * 0.45
    d += ` C${r(a.x + k)} ${r(a.y)} ${r(b.x - k)} ${r(b.y)} ${r(b.x)} ${r(b.y)}`
  }
  return { ok, points, d }
}

const r = (n: number) => Math.round(n * 10) / 10
