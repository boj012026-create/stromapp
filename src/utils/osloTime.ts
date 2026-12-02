const TZ = 'Europe/Oslo'
const HOUR_MS = 3_600_000

const formatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export interface OsloParts {
  date: string // YYYY-MM-DD
  hour: number
  minute: number
  weekday: number // 0 = søndag … 6 = lørdag
}

function weekdayOf(date: string): number {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function getOsloParts(instant: Date): OsloParts {
  const parts = formatter.formatToParts(instant)
  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? '0'
  const date = `${get('year')}-${get('month')}-${get('day')}`
  return { date, hour: Number(get('hour')), minute: Number(get('minute')), weekday: weekdayOf(date) }
}

export function getOsloTodayDate(now: Date = new Date()): string {
  return getOsloParts(now).date
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

export function diffDays(from: string, to: string): number {
  const ms = (s: string): number => Date.parse(`${s}T00:00:00Z`)
  return Math.round((ms(to) - ms(from)) / 86_400_000)
}

/** Alle YYYY-MM fra og med `from` til og med `to`. */
export function monthsBetween(from: string, to: string): string[] {
  const months: string[] = []
  let [y, m] = from.slice(0, 7).split('-').map(Number)
  const end = to.slice(0, 7)
  for (;;) {
    const key = `${y}-${String(m).padStart(2, '0')}`
    months.push(key)
    if (key >= end) return months
    m += 1
    if (m > 12) {
      m = 1
      y += 1
    }
  }
}

/** Epoch ms for 00:00 lokal tid i Oslo på gitt dato. */
export function osloMidnightMs(date: string): number {
  const [y, m, d] = date.split('-').map(Number)
  for (const offset of [1, 2]) {
    const candidate = Date.UTC(y, m - 1, d) - offset * HOUR_MS
    const p = getOsloParts(new Date(candidate))
    if (p.date === date && p.hour === 0) return candidate
  }
  throw new Error(`Kunne ikke finne midnatt for ${date}`)
}

/** Antall timer i døgnet: 23 (sommertid), 24 eller 25 (vintertid). */
export function hoursInOsloDay(date: string): number {
  return Math.round((osloMidnightMs(addDays(date, 1)) - osloMidnightMs(date)) / HOUR_MS)
}

function easterSunday(year: number): string {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Skjærtorsdag, langfredag, 1. påskedag, 2. påskedag, Kr. himmelfart, 1. og 2. pinsedag. */
const MOVING_OFFSETS = [-3, -2, 0, 1, 39, 49, 50]
const FIXED_HOLIDAYS = ['01-01', '05-01', '05-17', '12-25', '12-26']

export function isNorwegianHoliday(date: string): boolean {
  if (FIXED_HOLIDAYS.includes(date.slice(5))) return true
  const easter = easterSunday(Number(date.slice(0, 4)))
  return MOVING_OFFSETS.some((offset) => addDays(easter, offset) === date)
}

/** true = natt-/helge-/helligdagssats, false = dagsats (virkedag 06–22). */
export function isOffPeakRate(instant: Date): boolean {
  const { date, hour, weekday } = getOsloParts(instant)
  if (hour < 6 || hour >= 22) return true
  if (weekday === 0 || weekday === 6) return true
  return isNorwegianHoliday(date)
}
