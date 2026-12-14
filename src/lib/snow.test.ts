import { describe, expect, it } from 'vitest'
import { groundSnowPath, roofSnowPath, ROOF_SNOW_HEIGHT, snowyWindows } from './snow'

const b = { x: 100, y: 120, w: 80, h: 180, shaftX: 140 }

describe('snow shapes', () => {
  it('roof snow is deterministic and starts above the roof', () => {
    expect(roofSnowPath(b, 3)).toBe(roofSnowPath(b, 3))
    expect(roofSnowPath(b, 3)).toContain(`${b.y - ROOF_SNOW_HEIGHT}`)
    expect(roofSnowPath(b, 3).endsWith('Z')).toBe(true)
  })

  it('ground snow spans the full width', () => {
    const d = groundSnowPath(1200, 300)
    expect(d.startsWith('M0 300')).toBe(true)
    expect(d).toContain('L1200 300 Z')
  })

  it('only some windows get snow, sitting just above each window', () => {
    const windows = Array.from({ length: 30 }, (_, k) => ({ x: k * 10, y: 50, w: 6, h: 8 }))
    const snowy = snowyWindows(windows, 2)
    expect(snowy.length).toBeGreaterThan(0)
    expect(snowy.length).toBeLessThan(windows.length)
    for (const s of snowy) expect(s.y + s.h).toBeLessThanOrEqual(50.5)
  })
})
