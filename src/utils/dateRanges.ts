import { addDays } from './osloTime'

export type DateRange = readonly [from: string, to: string]

export interface QuickRanges {
  today: DateRange
  tomorrow: DateRange | null
  last7: DateRange
}

/** Hurtigvalg innenfor [min, max]. «I morgen» er null til morgendagens fil er synkronisert. */
export function quickRanges(today: string, min: string, max: string): QuickRanges {
  const clamp = (d: string): string => (d > max ? max : d < min ? min : d)
  const last = clamp(today)
  const tomorrow = addDays(today, 1)
  return {
    today: [last, last],
    tomorrow: tomorrow <= max ? [tomorrow, tomorrow] : null,
    last7: [clamp(addDays(last, -6)), last],
  }
}

export const isSameRange = (range: DateRange | null, from: string, to: string): boolean =>
  range !== null && range[0] === from && range[1] === to
