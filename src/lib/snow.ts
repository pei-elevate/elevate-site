import type { Building, Rect } from './skyline'

/** Deterministic pseudo-random value in [0, 1) so the snow looks hand-placed but never changes. */
const rand = (n: number) => ((Math.sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1

/** How far a roof's snow reaches above the roof line; the ✓ sits above this. */
export const ROOF_SNOW_HEIGHT = 9

/**
 * Snow lying on a roof: a rounded cap that overhangs the walls, with a wavy lower edge and the odd
 * drip running down the facade. Returns an SVG path in the building's viewBox units.
 */
export function roofSnowPath(b: Building, seed: number): string {
  const left = b.x - 4
  const right = b.x + b.w + 4
  const top = b.y - ROOF_SNOW_HEIGHT
  const base = b.y + 3
  let d = `M${left} ${base} L${left} ${top + 4} Q${left} ${top} ${left + 4} ${top} L${right - 4} ${top} Q${right} ${top} ${right} ${top + 4} L${right} ${base}`
  const segments = Math.max(3, Math.round((right - left) / 11))
  const step = (right - left) / segments
  for (let k = 0; k < segments; k++) {
    const x1 = right - k * step
    const x0 = x1 - step
    const r = rand(seed * 31 + k)
    const depth = r > 0.82 ? 10 + r * 6 : 2 + r * 5
    d += ` Q${(x0 + x1) / 2} ${base + depth} ${x0} ${base}`
  }
  return `${d} Z`
}

/** A wavy snow drift along the ground, `width` wide, sitting on `ground`. */
export function groundSnowPath(width: number, ground: number): string {
  let d = `M0 ${ground} L0 ${ground - 6}`
  const step = 40
  for (let x = 0, k = 0; x < width; x += step, k++) {
    const peak = ground - 7 - rand(k + 101) * 8
    d += ` Q${x + step / 2} ${peak} ${Math.min(width, x + step)} ${ground - 5 - rand(k + 202) * 3}`
  }
  return `${d} L${width} ${ground} Z`
}

/** Some windows (about one in three) carry a little ledge of snow on top. */
export function snowyWindows(windows: Rect[], seed: number): Rect[] {
  return windows
    .filter((_, k) => rand(seed * 17 + k) < 0.33)
    .map((c) => ({ x: c.x - 1, y: c.y - 2.5, w: c.w + 2, h: 3 }))
}
