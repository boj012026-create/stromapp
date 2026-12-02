import { describe, expect, it } from 'vitest'
import {
  formatAxisPrice,
  formatKpiWhen,
  formatPeriodTitle,
  formatPrice,
  formatTemp,
  formatTick,
  formatUpdatedAt,
  formatWind,
  toUnit,
  unitLabel,
  weatherIcon,
} from './format'

const noon = Date.parse('2026-12-02T12:00:00Z') // 13:00 Oslo, onsdag 2. desember

describe('priser og enheter', () => {
  it('formaterer kr/kWh med to desimaler og norsk komma', () => {
    expect(formatPrice(1.234, 'kr')).toBe('1,23')
    expect(formatPrice(0, 'kr')).toBe('0,00')
  })

  it('formaterer øre/kWh uten å endre underliggende verdi', () => {
    expect(toUnit(0.6543, 'ore')).toBeCloseTo(65.43, 10)
    expect(toUnit(0.6543, 'kr')).toBe(0.6543)
    expect(formatPrice(0.6543, 'ore')).toBe('65,4')
    expect(formatAxisPrice(0.6, 'ore')).toBe('60')
    expect(formatAxisPrice(0.6, 'kr')).toBe('0,60')
    expect(unitLabel('ore')).toBe('øre/kWh')
    expect(unitLabel('kr')).toBe('kr/kWh')
  })

  it('formaterer temperatur og vind med ett desimal og komma', () => {
    expect(formatTemp(5.94)).toBe('5,9 °C')
    expect(formatWind(6.2)).toBe('6,2 m/s')
  })
})

describe('tid og tittel', () => {
  it('viser klokkeslett for ett døgn og dato ellers (Oslo-tid)', () => {
    expect(formatTick(Date.parse('2026-12-01T13:00:00Z'), false, 1)).toBe('14:00')
    expect(formatTick(noon, true, 30)).toMatch(/2\./)
  })

  it('formaterer tidspunkt for Laveste/Høyeste', () => {
    expect(formatKpiWhen(noon, false, 1)).toBe('kl. 13:00')
    expect(formatKpiWhen(noon, false, 3)).toMatch(/2\. des\.? kl\. 13:00$/)
    expect(formatKpiWhen(noon, true, 30)).toMatch(/^ons\.? 2\. des/)
  })

  it('lager tittel for én dag og for en periode', () => {
    expect(formatPeriodTitle('2026-12-02', '2026-12-02', 'NO4 Nord-Norge')).toBe('Onsdag 2. desember 2026 — NO4 Nord-Norge')
    expect(formatPeriodTitle('2026-12-01', '2026-12-07', 'NO5 Vest-Norge')).toBe('1. desember – 7. desember 2026 — NO5 Vest-Norge')
  })

  it('formaterer sist oppdatert uten sekunder, og «aldri» uten data', () => {
    const text = formatUpdatedAt('2026-12-01T12:40:09Z')
    expect(text).toMatch(/13[.:]40/)
    expect(text).not.toMatch(/:09|\.09/)
    expect(formatUpdatedAt('')).toBe('aldri')
  })
})

describe('weatherIcon', () => {
  it('mapper værkoder til ikoner', () => {
    expect(weatherIcon(0)).toBe('☀️')
    expect(weatherIcon(61)).toBe('🌧️')
    expect(weatherIcon(95)).toBe('⛈️')
    expect(weatherIcon(null)).toBe('')
  })
})
