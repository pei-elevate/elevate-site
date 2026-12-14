import { describe, expect, it } from 'vitest'
import { santaRoute } from './santaRoute'

const desktop = {
  width: 1904,
  text: { left: 430, right: 995, top: 120, bottom: 350 },
  roofTop: 640,
  sleigh: { w: 300, h: 88 },
}

/** Sample a route's cubic segments (same construction as santaRoute) and return the sleigh centre path. */
function sample(points: { x: number; y: number }[]) {
  const out: { x: number; y: number }[] = []
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const k = (b.x - a.x) * 0.45
    const c1 = { x: a.x + k, y: a.y }
    const c2 = { x: b.x - k, y: b.y }
    for (let t = 0; t <= 1; t += 0.02) {
      const u = 1 - t
      out.push({
        x: u ** 3 * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t ** 3 * b.x,
        y: u ** 3 * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t ** 3 * b.y,
      })
    }
  }
  return out
}

function touches(input: typeof desktop) {
  const { points } = santaRoute(input)
  const { w, h } = input.sleigh
  return sample(points).some(({ x, y }) => {
    const box = { left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 }
    const hitsText = box.right > input.text.left && box.left < input.text.right && box.top < input.text.bottom && box.bottom > input.text.top
    const hitsRoofs = box.bottom > input.roofTop
    return hitsText || hitsRoofs
  })
}

describe('santaRoute', () => {
  it('never touches the text or the roofs on a wide screen', () => {
    expect(santaRoute(desktop).ok).toBe(true)
    expect(touches(desktop)).toBe(false)
  })

  it('starts high on the left and leaves high on the right when there is room', () => {
    const { points } = santaRoute(desktop)
    expect(points[0].x).toBeLessThan(0)
    expect(points[0].y).toBeLessThan(desktop.text.bottom)
    expect(points.at(-1)!.x).toBeGreaterThan(desktop.width)
    expect(points.at(-1)!.y).toBeLessThan(desktop.text.bottom)
  })

  it('stays in the free band on a phone, where the text spans the width', () => {
    const phone = { width: 390, text: { left: 16, right: 374, top: 110, bottom: 300 }, roofTop: 560, sleigh: { w: 220, h: 65 } }
    expect(santaRoute(phone).ok).toBe(true)
    expect(touches(phone)).toBe(false)
  })

  it('reports no room when the band is too thin', () => {
    expect(santaRoute({ ...desktop, roofTop: 420 }).ok).toBe(false)
  })
})
