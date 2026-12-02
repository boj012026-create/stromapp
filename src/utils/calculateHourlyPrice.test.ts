import { describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS } from '../config/powerConfig'
import type { PriceOptions } from '../types/priceConfig'
import { calculateHourlyPrice } from './calculateHourlyPrice'

const OFF: PriceOptions = {
  ...DEFAULT_OPTIONS,
  support: 'none',
  includeConsumptionTax: false,
  includeEnova: false,
  includeGridFee: false,
  includeMarkup: false,
  includeVat: false,
}
const WEEKDAY_NOON = '2026-12-02T12:00:00+01:00'
const WEEKDAY_NIGHT = '2026-12-02T23:00:00+01:00'
const SATURDAY_NOON = '2026-12-05T12:00:00+01:00'
const calc = (spot: number, o: Partial<PriceOptions>, zone: 'NO1' | 'NO4' | 'NO5' = 'NO5', t = WEEKDAY_NOON) =>
  calculateHourlyPrice(spot, t, zone, { ...OFF, ...o })

describe('calculateHourlyPrice', () => {
  it('gir ren spotpris når alle tillegg og støtteordninger er av', () => {
    expect(calc(0.5, {})).toBeCloseTo(0.5, 10)
  })

  it('legger på 25 % mva i NO1–NO3 og NO5, men alltid 0 % i NO4', () => {
    expect(calc(1, { includeVat: true }, 'NO1')).toBeCloseTo(1.25, 10)
    expect(calc(1, { includeVat: true }, 'NO5')).toBeCloseTo(1.25, 10)
    expect(calc(1, { includeVat: true }, 'NO4')).toBeCloseTo(1, 10)
  })

  it('strømstøtte: 90 % fradrag over 0.77 kr/kWh, ingen støtte under', () => {
    expect(calc(1.77, { support: 'stromstotte' })).toBeCloseTo(0.87, 10)
    expect(calc(0.7, { support: 'stromstotte' })).toBeCloseTo(0.7, 10)
    expect(calc(0.77, { support: 'stromstotte' })).toBeCloseTo(0.77, 10)
    expect(calc(-0.2, { support: 'stromstotte' })).toBeCloseTo(-0.2, 10)
  })

  it('Norgespris: fast 0.40 uavhengig av spot, pluss avgifter og mva', () => {
    expect(calc(3, { support: 'norgespris' })).toBeCloseTo(0.4, 10)
    expect(calc(0.1, { support: 'norgespris' })).toBeCloseTo(0.4, 10)
    const all = calc(3, { support: 'norgespris', includeConsumptionTax: true, includeEnova: true, includeVat: true })
    expect(all).toBeCloseTo((0.4 + 0.0713 + 0.01) * 1.25, 10)
  })

  it('velger dagsats på virkedag og natt-/helgesats på natt, helg og helligdag', () => {
    const o = { includeGridFee: true, gridDayOre: 30, gridNightOre: 20 }
    expect(calc(0, o, 'NO5', WEEKDAY_NOON)).toBeCloseTo(0.3, 10)
    expect(calc(0, o, 'NO5', WEEKDAY_NIGHT)).toBeCloseTo(0.2, 10)
    expect(calc(0, o, 'NO5', SATURDAY_NOON)).toBeCloseTo(0.2, 10)
    expect(calc(0, o, 'NO5', '2026-05-17T12:00:00+02:00')).toBeCloseTo(0.2, 10)
  })

  it('avgifter: el-avgift, fritak i Finnmark/Nord-Troms, Enova og påslag', () => {
    expect(calc(0, { includeConsumptionTax: true })).toBeCloseTo(0.0713, 10)
    expect(calc(0, { includeConsumptionTax: true, finnmarkNordTroms: true })).toBeCloseTo(0, 10)
    expect(calc(0, { includeEnova: true })).toBeCloseTo(0.01, 10)
    expect(calc(0, { includeMarkup: true, markupOre: 4 })).toBeCloseTo(0.04, 10)
    expect(calc(0, { includeMarkup: false, markupOre: 4 })).toBeCloseTo(0, 10)
  })
})
