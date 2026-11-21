import { isPlaceholder, type Milestone } from '../data/site'

export type BuildingState = 'done' | 'next' | 'future'

export interface StreetBuilding {
  milestone: Milestone
  state: BuildingState
  /** Relative height, 0..1. */
  height: number
  title: string
  date: string
}

export interface District {
  phase: Milestone['phase']
  buildings: StreetBuilding[]
}

const PHASE_ORDER: Milestone['phase'][] = ['Inception', 'Elaboration', 'Construction', 'Transition']
export const TBA = 'To be announced'

/** Deterministic pseudo-varied height in [0.45, 0.99] from the building's position. */
const heightAt = (i: number) => 0.45 + ((i * 37) % 55) / 100

/** Groups milestones into RUP-phase districts and derives each building's state and height. */
export function buildStreet(milestones: Milestone[]): District[] {
  const firstHidden = milestones.findIndex((m) => m.hidden)
  const buildings = milestones.map<StreetBuilding>((m, i) => ({
    milestone: m,
    state: !m.hidden ? 'done' : i === firstHidden ? 'next' : 'future',
    height: heightAt(i),
    title: isPlaceholder(m.name) ? TBA : m.name,
    date: isPlaceholder(m.date) ? TBA : m.date,
  }))
  return PHASE_ORDER.map((phase) => ({
    phase,
    buildings: buildings.filter((b) => b.milestone.phase === phase),
  })).filter((d) => d.buildings.length > 0)
}
