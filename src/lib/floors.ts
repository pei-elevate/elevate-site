/** Elevator floor labels from the top floor down to the ground floor: 4 -> ['3', '2', '1', 'G']. */
export function floorLabels(count: number): string[] {
  return Array.from({ length: count }, (_, i) => (i === count - 1 ? 'G' : String(count - 1 - i)))
}
