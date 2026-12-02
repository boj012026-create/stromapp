import type { PriceUnit } from '../types/priceConfig'

const TZ = 'Europe/Oslo'
const num = (digits: number) =>
  new Intl.NumberFormat('nb-NO', { minimumFractionDigits: digits, maximumFractionDigits: digits })
const kr = num(2)
const ore = num(1)
const oreAxis = num(0)
const one = num(1)
const osloHour = new Intl.DateTimeFormat('nb-NO', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const osloDay = new Intl.DateTimeFormat('nb-NO', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' })
const fullDay = new Intl.DateTimeFormat('nb-NO', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const dayMonth = new Intl.DateTimeFormat('nb-NO', { timeZone: TZ, day: 'numeric', month: 'long' })
const updated = new Intl.DateTimeFormat('nb-NO', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' })

export const toUnit = (valueKr: number, unit: PriceUnit): number => (unit === 'ore' ? valueKr * 100 : valueKr)
export const unitLabel = (unit: PriceUnit): string => (unit === 'ore' ? 'øre/kWh' : 'kr/kWh')

/** Pris i valgt enhet (beregningene er alltid i kr/kWh). */
export const formatPrice = (valueKr: number, unit: PriceUnit): string =>
  unit === 'ore' ? ore.format(toUnit(valueKr, unit)) : kr.format(valueKr)

export const formatAxisPrice = (valueKr: number, unit: PriceUnit): string =>
  unit === 'ore' ? oreAxis.format(toUnit(valueKr, unit)) : kr.format(valueKr)

export const formatTemp = (value: number): string => `${one.format(value)} °C`
export const formatWind = (value: number): string => `${one.format(value)} m/s`

/** Aksemerke: klokkeslett for ett døgn, ellers dato. */
export function formatTick(ms: number, daily: boolean, spanDays: number): string {
  const d = new Date(ms)
  return daily || spanDays > 1 ? osloDay.format(d) : osloHour.format(d)
}

/** Tooltip-tittel: dato og klokkeslett (kun dato for dagssnitt). */
export function formatTooltipLabel(ms: number, daily: boolean): string {
  const d = new Date(ms)
  return daily ? osloDay.format(d) : `${osloDay.format(d)} ${osloHour.format(d)}`
}

/** Tidspunkt under Laveste/Høyeste: «kl. 13:00», «ons. 2. des. kl. 13:00» eller «ons. 2. des.». */
export function formatKpiWhen(ms: number, daily: boolean, spanDays: number): string {
  const d = new Date(ms)
  if (daily) return osloDay.format(d)
  const time = `kl. ${osloHour.format(d)}`
  return spanDays <= 1 ? time : `${osloDay.format(d)} ${time}`
}

const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
const noon = (date: string): Date => new Date(`${date}T12:00:00Z`)

/** «Onsdag 2. desember 2026 — NO4 Nord-Norge» eller «1. desember – 7. desember 2026 — …». */
export function formatPeriodTitle(from: string, to: string, zoneLabel: string): string {
  const period =
    from === to
      ? capitalize(fullDay.format(noon(from)))
      : `${dayMonth.format(noon(from))} – ${dayMonth.format(noon(to))} ${to.slice(0, 4)}`
  return `${period} — ${zoneLabel}`
}

export function formatUpdatedAt(iso: string): string {
  const ms = Date.parse(iso)
  return Number.isNaN(ms) ? 'aldri' : updated.format(new Date(ms))
}

/** WMO-værkode til emoji. */
export function weatherIcon(code: number | null): string {
  if (code === null) return ''
  if (code === 0) return '☀️'
  if (code <= 2) return '🌤️'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 57) return '🌦️'
  if (code <= 67) return '🌧️'
  if (code <= 77) return '❄️'
  if (code <= 82) return '🌧️'
  if (code <= 86) return '🌨️'
  return '⛈️'
}
