import {
  CONSUMPTION_TAX,
  ENOVA_FEE,
  NORGESPRIS,
  STROMSTOTTE_SHARE,
  STROMSTOTTE_THRESHOLD,
  VAT_FACTOR,
} from '../config/powerConfig'
import type { PriceOptions, Zone } from '../types/priceConfig'
import { isOffPeakRate } from './osloTime'

/** Kraftpris eks. mva etter valgt støtteordning. */
export function applySupport(spot: number, support: PriceOptions['support']): number {
  if (support === 'norgespris') return NORGESPRIS
  if (support === 'stromstotte' && spot > STROMSTOTTE_THRESHOLD) {
    return spot - STROMSTOTTE_SHARE * (spot - STROMSTOTTE_THRESHOLD)
  }
  return spot
}

export function vatFactor(zone: Zone, options: Pick<PriceOptions, 'includeVat'>): number {
  return options.includeVat && zone !== 'NO4' ? VAT_FACTOR : 1
}

function gridFee(time: string, o: PriceOptions): number {
  if (!o.includeGridFee) return 0
  const ore = isOffPeakRate(new Date(time)) ? o.gridNightOre : o.gridDayOre
  return ore / 100
}

/** Reell pris i kr/kWh for én time. `spotNok` er eks. mva, `time` er ISO med offset. */
export function calculateHourlyPrice(
  spotNok: number,
  time: string,
  zone: Zone,
  options: PriceOptions,
): number {
  let total = applySupport(spotNok, options.support)
  if (options.includeConsumptionTax && !options.finnmarkNordTroms) total += CONSUMPTION_TAX
  if (options.includeEnova) total += ENOVA_FEE
  total += gridFee(time, options)
  if (options.includeMarkup) total += options.markupOre / 100
  return total * vatFactor(zone, options)
}
