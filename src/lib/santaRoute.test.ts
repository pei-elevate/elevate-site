import { describe, expect, it } from 'vitest'
import { routeTouches, santaRoute } from './santaRoute'

const desktop = {
  width: 1904,
  text: { left: 393, right: 948, top: 137, bottom: 387 },
  roofTop: 616,
  sleigh: { w: 300, h: 88 },
}

const phone = { width: 390, text: { left: 16, right: 374, top: 110, bottom: 374 }, roofTop: 632, sleigh: { w: 220, h: 65 } }

describe('santaRoute', () => {
  it('never touches the text or the roofs, even tilted to its heading, on a wide screen', () => {
    const route = santaRoute(desktop)
    expect(route.ok).toBe(true)
    expect(routeTouches(route.points, desktop)).toBe(false)
  })

  it('starts high on the left and leaves high on the right when there is room', () => {
    const { points } = santaRoute(desktop)
    expect(points[0].x).toBeLessThan(0)
    expect(points[0].y).toBeLessThan(desktop.text.bottom)
    expect(points.at(-1)!.x).toBeGreaterThan(desktop.width)
    expect(points.at(-1)!.y).toBeLessThan(desktop.text.bottom)
  })

  it('stays in the free band on a phone, where the text spans the width', () => {
    const route = santaRoute(phone)
    expect(route.ok).toBe(true)
    expect(routeTouches(route.points, phone)).toBe(false)
  })

  it.each([
    ['1440×820', { width: 1440, text: { left: 168, right: 723, top: 137, bottom: 391 }, roofTop: 588, sleigh: { w: 300, h: 88 } }],
    ['1280×720', { width: 1280, text: { left: 88, right: 643, top: 120, bottom: 370 }, roofTop: 520, sleigh: { w: 300, h: 88 } }],
  ])('fits a laptop screen (%s) without touching anything', (_, laptop) => {
    const route = santaRoute(laptop)
    expect(route.ok).toBe(true)
    expect(routeTouches(route.points, laptop)).toBe(false)
  })

  it('reports no room when the band is too thin', () => {
    expect(santaRoute({ ...desktop, roofTop: 420 }).ok).toBe(false)
  })
})
