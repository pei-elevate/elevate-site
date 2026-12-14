/** Elevator floor labels from the top floor down to floor 0: 4 -> ['3', '2', '1', '0']. */
export function floorLabels(count: number): string[] {
  return Array.from({ length: count }, (_, i) => String(count - 1 - i))
}
