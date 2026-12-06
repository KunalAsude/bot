import type { CopyKey } from '@/data/copy'

// Morning aarti about 6:00 to 7:30, evening aarti about 18:00 to 19:30 (local time).
const AARTI_WINDOWS: [number, number][] = [
  [6 * 60, 7 * 60 + 30],
  [18 * 60, 19 * 60 + 30],
]

/** The afternoon welcome is the original `greeting` copy. */
export function greetingKey(now: Date): CopyKey {
  const hour = now.getHours()
  if (hour >= 4 && hour < 12) return 'greetMorning'
  if (hour >= 12 && hour < 17) return 'greeting'
  if (hour >= 17 && hour < 21) return 'greetEvening'
  return 'greetNight'
}

export function nearAartiTime(now: Date): boolean {
  const minutes = now.getHours() * 60 + now.getMinutes()
  return AARTI_WINDOWS.some(([from, to]) => minutes >= from && minutes <= to)
}
