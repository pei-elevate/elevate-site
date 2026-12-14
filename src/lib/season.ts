/**
 * Christmas decorations (snow on the skyline, falling snow, fairy lights) show from
 * 1 December to 6 January (Epiphany) and switch themselves off afterwards.
 */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth()
  return month === 11 || (month === 0 && date.getDate() <= 6)
}
