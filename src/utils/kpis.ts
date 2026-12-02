import type { ChartPoint } from '../types/priceConfig'

export interface Extreme {
  value: number
  ms: number
}

export interface Kpis {
  avg: number
  min: Extreme
  max: Extreme
  /** Snitt støtte/besparelse i kr/kWh (negativ = merkostnad). */
  avgSaving: number
}

const mean = (values: number[]): number => values.reduce((s, v) => s + v, 0) / values.length

/** Nøkkeltall for serien. Kall FØR det syntetiske sluttpunktet legges til. Ved likhet vinner første tidspunkt. */
export function computeKpis(points: ChartPoint[]): Kpis {
  if (points.length === 0) {
    return { avg: 0, min: { value: 0, ms: 0 }, max: { value: 0, ms: 0 }, avgSaving: 0 }
  }
  const first: Extreme = { value: points[0].real, ms: points[0].ms }
  const pick = (better: (a: number, b: number) => boolean): Extreme =>
    points.reduce((best, p) => (better(p.real, best.value) ? { value: p.real, ms: p.ms } : best), first)
  return {
    avg: mean(points.map((p) => p.real)),
    min: pick((a, b) => a < b),
    max: pick((a, b) => a > b),
    avgSaving: mean(points.map((p) => p.saving)),
  }
}
