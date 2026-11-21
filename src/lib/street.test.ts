import { describe, expect, it } from 'vitest'
import type { Milestone } from '../data/site'
import { buildStreet, TBA } from './street'

const ms = (
  code: string,
  phase: Milestone['phase'],
  hidden = false,
  name = `${code} name`,
  date = '01/01',
): Milestone => ({
  id: code.toLowerCase(),
  code,
  label: `Milestone ${code.slice(1)}`,
  name,
  phase,
  summary: 's',
  date,
  canvaEmbedUrl: '[CANVA EMBED URL]',
  sections: [],
  hidden,
})

const flat = (m: Milestone[]) => buildStreet(m).flatMap((d) => d.buildings)

describe('buildStreet', () => {
  it('groups by phase in RUP order, omitting empty phases', () => {
    const d = buildStreet([ms('M3', 'Construction'), ms('M1', 'Inception')])
    expect(d.map((x) => x.phase)).toEqual(['Inception', 'Construction'])
  })

  it('first hidden is next, later hidden are future', () => {
    const b = flat([ms('M1', 'Inception'), ms('M2', 'Elaboration', true), ms('M3', 'Construction', true)])
    expect(b.map((x) => x.state)).toEqual(['done', 'next', 'future'])
  })

  it('all done when nothing hidden', () => {
    const b = flat([ms('M1', 'Inception'), ms('M2', 'Elaboration')])
    expect(b.every((x) => x.state === 'done')).toBe(true)
  })

  it('placeholder name and date render as To be announced', () => {
    const [b] = flat([ms('M5', 'Transition', true, '[M5 NAME]', '[DATE]')])
    expect(b.title).toBe(TBA)
    expect(b.date).toBe(TBA)
  })

  it('heights are deterministic and in [0.45, 1]', () => {
    const input = Array.from({ length: 8 }, (_, i) => ms(`M${i + 1}`, 'Transition'))
    const a = flat(input).map((x) => x.height)
    expect(flat(input).map((x) => x.height)).toEqual(a)
    expect(a.every((h) => h >= 0.45 && h <= 1)).toBe(true)
    expect(a.every((h, i) => i === 0 || h > a[i - 1])).toBe(false)
  })
})
