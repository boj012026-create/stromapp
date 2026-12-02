import { describe, expect, it } from 'vitest'
import {
  addDays,
  diffDays,
  getOsloParts,
  hoursInOsloDay,
  isNorwegianHoliday,
  isOffPeakRate,
  monthsBetween,
  osloMidnightMs,
} from './osloTime'

const at = (iso: string): Date => new Date(iso)

describe('getOsloParts', () => {
  it('gir dato, time og ukedag i Europe/Oslo (vintertid)', () => {
    expect(getOsloParts(at('2026-12-01T13:30:00Z'))).toEqual({
      date: '2026-12-01',
      hour: 14,
      minute: 30,
      weekday: 2,
    })
  })

  it('gir dato, time og ukedag i Europe/Oslo (sommertid)', () => {
    const p = getOsloParts(at('2026-07-04T22:30:00Z')) // 00:30 søndag lokalt
    expect(p).toMatchObject({ date: '2026-07-05', hour: 0, weekday: 0 })
  })

  it('bruker aldri time 24 ved midnatt', () => {
    expect(getOsloParts(at('2026-12-01T23:00:00Z')).hour).toBe(0)
  })
})

describe('datohjelpere', () => {
  it('addDays/diffDays/monthsBetween', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(diffDays('2026-12-01', '2026-12-08')).toBe(7)
    expect(monthsBetween('2026-11-20', '2027-01-02')).toEqual(['2026-11', '2026-12', '2027-01'])
    expect(monthsBetween('2026-03-01', '2026-03-31')).toEqual(['2026-03'])
  })
})

describe('isOffPeakRate', () => {
  it('bruker dagsats på virkedager 06:00–21:59', () => {
    expect(isOffPeakRate(at('2026-12-02T05:00:00Z'))).toBe(false) // 06:00 onsdag
    expect(isOffPeakRate(at('2026-12-02T20:59:00Z'))).toBe(false) // 21:59
  })

  it('bruker nattsats 22:00–05:59', () => {
    expect(isOffPeakRate(at('2026-12-02T21:00:00Z'))).toBe(true) // 22:00
    expect(isOffPeakRate(at('2026-12-02T04:59:00Z'))).toBe(true) // 05:59
  })

  it('bruker helgesats hele døgnet lørdag og søndag', () => {
    expect(isOffPeakRate(at('2026-12-05T11:00:00Z'))).toBe(true)
    expect(isOffPeakRate(at('2026-12-06T11:00:00Z'))).toBe(true)
  })

  it.each([
    '2026-01-01', '2026-05-01', '2026-05-17', '2026-12-25', '2026-12-26',
    // påske 2026: 5. april
    '2026-04-02', '2026-04-03', '2026-04-05', '2026-04-06', '2026-05-14', '2026-05-24', '2026-05-25',
  ])('regner %s som helligdag', (date) => {
    expect(isNorwegianHoliday(date)).toBe(true)
    expect(isOffPeakRate(at(`${date}T11:00:00Z`))).toBe(true)
  })

  it('regner vanlige virkedager som ikke-helligdag', () => {
    expect(isNorwegianHoliday('2026-04-07')).toBe(false)
    expect(isNorwegianHoliday('2026-12-02')).toBe(false)
  })
})

describe('sommertid og vintertid', () => {
  it('har 23 timer ved overgang til sommertid (02:00 hoppes over)', () => {
    expect(hoursInOsloDay('2026-03-29')).toBe(23)
  })

  it('har 25 timer ved overgang til vintertid (02:00 forekommer to ganger)', () => {
    expect(hoursInOsloDay('2026-10-25')).toBe(25)
  })

  it('har 24 timer en vanlig dag, og midnatt er korrekt', () => {
    expect(hoursInOsloDay('2026-12-01')).toBe(24)
    expect(new Date(osloMidnightMs('2026-07-01')).toISOString()).toBe('2026-06-30T22:00:00.000Z')
    expect(new Date(osloMidnightMs('2026-12-01')).toISOString()).toBe('2026-11-30T23:00:00.000Z')
  })
})
