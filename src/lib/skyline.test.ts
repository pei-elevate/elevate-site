import { describe, expect, it } from 'vitest'
import { checkPosition, layoutSkyline, shaftTop, SHAFT_WIDTH, SKYLINE_GEOMETRY, WINDOW, windowGrid } from './skyline'

const opts = { width: 1200, ground: 300, maxHeight: 220 }
const hero = layoutSkyline(SKYLINE_GEOMETRY)

describe('layoutSkyline', () => {
  it('fills the width', () => {
    const b = layoutSkyline(opts)
    const last = b[b.length - 1]
    expect(last.x + last.w).toBeGreaterThanOrEqual(opts.width)
  })
  it('is deterministic', () => {
    expect(layoutSkyline(opts)).toEqual(layoutSkyline(opts))
  })
  it('no building is taller than maxHeight', () => {
    for (const b of layoutSkyline(opts)) expect(b.h).toBeLessThanOrEqual(opts.maxHeight)
  })
  it('puts the shaft inside the building', () => {
    for (const b of layoutSkyline(opts)) {
      expect(b.shaftX).toBeGreaterThan(b.x)
      expect(b.shaftX).toBeLessThan(b.x + b.w)
    }
  })
})

describe('windowGrid', () => {
  // The milestone street uses the same helper on an 80-unit facade.
  const buildings = [...hero, { x: 0, y: 26, w: 80, h: 150, shaftX: 40 }]

  it('has the same number of columns on each side of the shaft', () => {
    for (const b of buildings) {
      const cells = windowGrid(b)
      expect(cells.length).toBeGreaterThan(0)
      const left = new Set(cells.filter((c) => c.x < b.shaftX).map((c) => c.x))
      const right = new Set(cells.filter((c) => c.x > b.shaftX).map((c) => c.x))
      expect(left.size).toBeGreaterThan(0)
      expect(left.size).toBe(right.size)
    }
  })
  it('keeps the same gap from the shaft edge to the nearest window on both sides, in every building', () => {
    for (const b of buildings) {
      const cells = windowGrid(b)
      const nearestLeft = Math.max(...cells.filter((c) => c.x < b.shaftX).map((c) => c.x + c.w))
      const nearestRight = Math.min(...cells.filter((c) => c.x > b.shaftX).map((c) => c.x))
      expect(b.shaftX - SHAFT_WIDTH / 2 - nearestLeft).toBeCloseTo(WINDOW.gap)
      expect(nearestRight - (b.shaftX + SHAFT_WIDTH / 2)).toBeCloseTo(WINDOW.gap)
    }
  })
  it('uses the same column pitch on both sides', () => {
    for (const b of buildings) {
      const xs = [...new Set(windowGrid(b).map((c) => c.x))].sort((a, z) => a - z)
      const half = xs.length / 2
      for (let i = 1; i < xs.length; i++) {
        if (i === half) continue // across the shaft
        expect(xs[i] - xs[i - 1]).toBeCloseTo(WINDOW.pitchX)
      }
    }
  })
  it('keeps every window inside the facade, with equal side margins', () => {
    for (const b of buildings) {
      const cells = windowGrid(b)
      for (const c of cells) {
        expect(c.x - b.x).toBeGreaterThanOrEqual(WINDOW.sideMargin)
        expect(b.x + b.w - (c.x + c.w)).toBeGreaterThanOrEqual(WINDOW.sideMargin)
        expect(c.y).toBeGreaterThan(b.y)
        expect(c.y + c.h).toBeLessThan(b.y + b.h)
      }
      const leftMargin = Math.min(...cells.map((c) => c.x)) - b.x
      const rightMargin = b.x + b.w - Math.max(...cells.map((c) => c.x + c.w))
      expect(leftMargin).toBeCloseTo(rightMargin)
    }
  })
  it('puts the top window row level with the shaft top, using the same row pitch everywhere', () => {
    for (const b of buildings) {
      const ys = [...new Set(windowGrid(b).map((c) => c.y))].sort((a, z) => a - z)
      expect(ys[0]).toBe(shaftTop(b))
      for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBe(WINDOW.pitchY)
    }
  })
})

describe('hero checks', () => {
  it('each check sits above its roof, within its building, and never overlaps a neighbour', () => {
    const boxes = hero.map((b) => checkPosition(b, SKYLINE_GEOMETRY.checkSize).box)
    hero.forEach((b, i) => {
      const box = boxes[i]
      expect(box.y + box.h).toBeLessThan(b.y)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.x).toBeGreaterThan(b.x)
      expect(box.x + box.w).toBeLessThan(b.x + b.w)
      if (i > 0) expect(boxes[i - 1].x + boxes[i - 1].w).toBeLessThan(box.x)
    })
  })
})
