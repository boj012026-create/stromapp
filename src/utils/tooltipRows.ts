import type { ChartPoint, PriceUnit } from '../types/priceConfig'
import { formatPrice, formatTemp, formatWind, unitLabel } from './format'

export interface TooltipRow {
  key: 'real' | 'spot' | 'temp' | 'wind'
  label: string
  value: string
  color: string
}

export interface TooltipFlags {
  unit: PriceUnit
  showSpot: boolean
  showTemp: boolean
  showWind: boolean
}

/** Rader i den samlede tooltipen: pris, spot, temperatur og vind for samme tidspunkt. */
export function buildTooltipRows(p: ChartPoint, f: TooltipFlags): TooltipRow[] {
  const price = (v: number): string => `${formatPrice(v, f.unit)} ${unitLabel(f.unit)}`
  const rows: TooltipRow[] = [{ key: 'real', label: 'Reell pris', value: price(p.real), color: 'var(--color-accent)' }]
  if (f.showSpot) rows.push({ key: 'spot', label: 'Spotpris', value: price(p.spot), color: 'var(--color-spot)' })
  if (f.showTemp && p.temp !== null) rows.push({ key: 'temp', label: 'Temperatur', value: formatTemp(p.temp), color: 'var(--color-temp)' })
  if (f.showWind && p.wind !== null) rows.push({ key: 'wind', label: 'Vind', value: formatWind(p.wind), color: 'var(--color-wind)' })
  return rows
}
