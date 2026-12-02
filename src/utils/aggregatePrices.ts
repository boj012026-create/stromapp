import type { ChartPoint, PriceOptions, PriceRow, WeatherRow, Zone } from '../types/priceConfig'
import { applySupport, calculateHourlyPrice, vatFactor } from './calculateHourlyPrice'
import { addDays, osloMidnightMs } from './osloTime'

const HOUR_MS = 3_600_000

export interface HourlyPrice {
  time: string
  ms: number
  nok: number
}

const mean = (values: number[]): number => values.reduce((s, v) => s + v, 0) / values.length

/** Grupperer 15-minutters (eller timesvise) rader til timesnitt. Håndterer 23/25-timersdøgn via epoch. */
export function groupToHourly(rows: PriceRow[]): HourlyPrice[] {
  const groups = new Map<number, { time: string; values: number[] }>()
  for (const [time, nok] of rows) {
    const key = Math.floor(new Date(time).getTime() / HOUR_MS) * HOUR_MS
    const group = groups.get(key) ?? { time, values: [] }
    group.values.push(nok)
    groups.set(key, group)
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a - b)
    .map(([ms, g]) => ({ time: g.time, ms, nok: mean(g.values) }))
}

/** Legger kun til et syntetisk sluttpunkt for stepAfter-grafen. Regn nøkkeltall FØR denne. */
export function addSyntheticEnd(points: ChartPoint[], endMs: number): ChartPoint[] {
  const last = points[points.length - 1]
  if (!last) return points
  return [...points, { ...last, ms: endMs }]
}

function weatherLookup(weather: WeatherRow[]): Map<string, WeatherRow> {
  return new Map(weather.map((w) => [w[0].slice(0, 13), w]))
}

/** Reell timepris (inkl. støtte, avgifter, mva) per time, med værdata flettet på lokal time. */
export function buildHourlySeries(
  rows: PriceRow[],
  weather: WeatherRow[],
  zone: Zone,
  options: PriceOptions,
): ChartPoint[] {
  const wx = weatherLookup(weather)
  const vat = vatFactor(zone, options)
  return groupToHourly(rows).map((h) => {
    const w = wx.get(h.time.slice(0, 13))
    return {
      time: h.time,
      ms: h.ms,
      real: calculateHourlyPrice(h.nok, h.time, zone, options),
      spot: h.nok * vat,
      saving: (h.nok - applySupport(h.nok, options.support)) * vat,
      temp: w?.[1] ?? null,
      wind: w?.[2] ?? null,
      code: w?.[3] ?? null,
    }
  })
}

const avgOrNull = (values: (number | null)[]): number | null => {
  const nums = values.filter((v): v is number => v !== null)
  return nums.length ? mean(nums) : null
}

/** Dagssnitt av allerede utregnet reell timepris (strømstøtte regnes dermed time for time). */
export function dailyAverages(hourly: ChartPoint[]): ChartPoint[] {
  const byDate = new Map<string, ChartPoint[]>()
  for (const p of hourly) {
    const date = p.time.slice(0, 10)
    byDate.set(date, [...(byDate.get(date) ?? []), p])
  }
  return [...byDate.entries()].map(([date, pts]) => ({
    time: `${date}T00:00:00`,
    ms: osloMidnightMs(date),
    real: mean(pts.map((p) => p.real)),
    spot: mean(pts.map((p) => p.spot)),
    saving: mean(pts.map((p) => p.saving)),
    temp: avgOrNull(pts.map((p) => p.temp)),
    wind: avgOrNull(pts.map((p) => p.wind)),
    code: null,
  }))
}

export function buildSeries(
  rows: PriceRow[],
  weather: WeatherRow[],
  zone: Zone,
  options: PriceOptions,
  daily: boolean,
): ChartPoint[] {
  const hourly = buildHourlySeries(rows, weather, zone, options)
  return daily ? dailyAverages(hourly) : hourly
}

/** Slutt-ms for siste punkt: neste midnatt (dagssnitt) eller +1 time (timer). */
export function seriesEndMs(points: ChartPoint[], daily: boolean): number {
  const last = points[points.length - 1]
  if (!last) return 0
  return daily ? osloMidnightMs(addDays(last.time.slice(0, 10), 1)) : last.ms + HOUR_MS
}
