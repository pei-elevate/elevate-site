export interface Building {
  x: number
  y: number
  w: number
  h: number
  shaftX: number
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

const GAP = 6

/** Rise duration of a shaft. Must match the `shaft-rise` animation in index.css: the check pops in when the shaft is done. */
export const SHAFT_RISE_MS = 700
/** Delay between one building's shaft starting to rise and the next. */
export const SHAFT_STAGGER_MS = 120

/** Width of the elevator shaft drawn up the middle of a building. */
export const SHAFT_WIDTH = 8

/**
 * Window grid, in the same units as the building. Columns sit at shaft centre ± (shaft half-width +
 * gap + k·pitch), so every building has the same shaft-to-window distance on both sides.
 */
export const WINDOW = { top: 10, w: 6, h: 8, gap: 4, pitchX: 14, pitchY: 18, sideMargin: 6 } as const

/** Hero skyline geometry. All coordinates are SVG viewBox units, not pixels. */
export const SKYLINE_GEOMETRY = {
  /** Wide enough that big screens see more buildings instead of bigger ones (the SVG has a fixed height). */
  width: 2400,
  ground: 300,
  maxHeight: 220,
  checkSize: 18,
  viewBox: '0 0 2400 300',
  preserveAspectRatio: 'xMidYMax slice',
} as const

/** Deterministic skyline: buildings side by side until `width` is filled. */
export function layoutSkyline(opts: { width: number; ground: number; maxHeight: number }): Building[] {
  const { width, ground, maxHeight } = opts
  const widths: number[] = []
  for (let x = 0, i = 0; x < width; i++) {
    const w = 60 + ((i * 37) % 50)
    widths.push(w)
    x += w + GAP
  }
  const base = Math.min(50, maxHeight * 0.4)

  let x = 0
  return widths.map((w, i) => {
    const h = base + ((i * 53) % (maxHeight - base))
    const b: Building = { x, y: ground - h, w, h, shaftX: x + w / 2 }
    x += w + GAP
    return b
  })
}

/**
 * Windows of a building's facade, laid out symmetrically from the shaft outwards: the k-th column on
 * each side starts `SHAFT_WIDTH / 2 + gap + k·pitchX` from the shaft centre, and only columns that fit
 * inside the facade with at least `sideMargin` to spare are kept. Rows start `top` below the roof.
 */
export function windowGrid(b: Building): Rect[] {
  const rows = Math.max(0, Math.floor((b.h - 14) / WINDOW.pitchY))
  const reach = Math.min(b.shaftX - b.x, b.x + b.w - b.shaftX) - WINDOW.sideMargin
  const first = SHAFT_WIDTH / 2 + WINDOW.gap
  const cols = Math.max(0, Math.floor((reach - first - WINDOW.w) / WINDOW.pitchX) + 1)
  const cells: Rect[] = []
  for (let r = 0; r < rows; r++) {
    const y = b.y + WINDOW.top + r * WINDOW.pitchY
    for (let k = 0; k < cols; k++) {
      const offset = first + k * WINDOW.pitchX
      cells.push({ x: b.shaftX - offset - WINDOW.w, y, w: WINDOW.w, h: WINDOW.h })
      cells.push({ x: b.shaftX + offset, y, w: WINDOW.w, h: WINDOW.h })
    }
  }
  return cells
}

/** Top of the elevator shaft: level with the top of the first window row. */
export function shaftTop(b: Building): number {
  return b.y + WINDOW.top
}

/**
 * Where a building's ✓ goes: centred on the shaft, sitting on top of the roof.
 * `x`/`y` are the text anchor (middle / baseline); `box` is the glyph's bounding box.
 */
export function checkPosition(b: Building, size: number, gap = 6): { x: number; y: number; box: Rect } {
  const y = b.y - gap
  return { x: b.shaftX, y, box: { x: b.shaftX - size / 2, y: y - size, w: size, h: size } }
}
