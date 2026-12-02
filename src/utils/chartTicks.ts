import type { ChartPoint } from '../types/priceConfig'

const MAX_TICKS = 8

function thin(ticks: number[], max: number): number[] {
  const step = Math.ceil(ticks.length / max)
  return ticks.filter((_, i) => i % step === 0)
}

/** Velger pene x-ticks ut fra selve datapunktene (lokal tid), uavhengig av 23/25-timersdøgn. */
export function pickTicks(points: ChartPoint[], daily: boolean, spanDays: number): number[] {
  if (daily) return thin(points.map((p) => p.ms), MAX_TICKS)
  if (spanDays <= 1) {
    return points.filter((p) => Number(p.time.slice(11, 13)) % 3 === 0 && p.time.slice(14, 16) === '00').map((p) => p.ms)
  }
  return thin(points.filter((p) => p.time.slice(11, 13) === '00').map((p) => p.ms), MAX_TICKS)
}

/** Y-skala for vindpanelet: runde trinn (3/6/10 m/s) og alltid minst to trinn. */
export function windScale(maxWind: number): { max: number; ticks: number[] } {
  const step = maxWind <= 12 ? 3 : maxWind <= 24 ? 6 : 10
  const max = Math.max(step * 2, Math.ceil(maxWind / step) * step)
  return { max, ticks: Array.from({ length: max / step + 1 }, (_, i) => i * step) }
}
