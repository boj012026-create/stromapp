import type { ChartPoint, PriceUnit } from '../types/priceConfig'
import { formatKpiWhen, formatPrice, unitLabel } from '../utils/format'
import type { Kpis } from '../utils/kpis'
import { KpiCard } from './ui/KpiCard'

interface Props {
  kpis: Kpis
  current: ChartPoint | null
  daily: boolean
  spanDays: number
  unit: PriceUnit
  hasSupport: boolean
}

export function StatsBar({ kpis, current, daily, spanDays, unit, hasSupport }: Props) {
  const price = (v: number): string => formatPrice(v, unit)
  const when = (ms: number): string => formatKpiWhen(ms, daily, spanDays)
  const label = unitLabel(unit)
  const showNow = current !== null && !daily
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {showNow && <KpiCard label="Nå" value={price(current.real)} unit={label} strong />}
      <KpiCard label="Snitt" value={price(kpis.avg)} unit={label} strong={!showNow} />
      <KpiCard label="Laveste" value={price(kpis.min.value)} unit={label} note={when(kpis.min.ms)} indicator="good" />
      <KpiCard label="Høyeste" value={price(kpis.max.value)} unit={label} note={when(kpis.max.ms)} indicator="bad" />
      {hasSupport && (
        <KpiCard
          label={kpis.avgSaving >= 0 ? 'Snitt besparelse' : 'Snitt merkostnad'}
          value={price(Math.abs(kpis.avgSaving))}
          unit={label}
          note="mot spotpris"
        />
      )}
    </dl>
  )
}
