import { describe, expect, it } from 'vitest'
import { floorLabels } from './floors'

describe('floorLabels', () => {
  it('counts down to G', () => expect(floorLabels(4)).toEqual(['3', '2', '1', 'G']))
  it('single floor is G', () => expect(floorLabels(1)).toEqual(['G']))
  it('empty', () => expect(floorLabels(0)).toEqual([]))
})
