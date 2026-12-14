import { describe, expect, it } from 'vitest'
import { floorLabels } from './floors'

describe('floorLabels', () => {
  it('counts down to floor 0', () => expect(floorLabels(4)).toEqual(['3', '2', '1', '0']))
  it('single floor is 0', () => expect(floorLabels(1)).toEqual(['0']))
  it('empty', () => expect(floorLabels(0)).toEqual([]))
})
