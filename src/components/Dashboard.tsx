import { useMemo, useState } from 'react'
import { MIN_START_DATE, ZONE_LABELS } from '../config/powerConfig'
import { usePeriodData, type Loadable } from '../hooks/usePowerData'
import type { SettingsActions } from '../hooks/useSettings'
import { buildPeriodView, type PeriodData } from '../services/periodPriceService'
import type { Manifest } from '../types/priceConfig'
import { formatPeriodTitle, formatUpdatedAt } from '../utils/format'
import { getOsloTodayDate } from '../utils/osloTime'
import type { Settings } from '../utils/settingsStorage'
import { ChartFrame } from './ChartFrame'
import { DateRangePicker } from './DateRangePicker'
import { PowerStepChart } from './PowerStepChart'
import { PriceFilterBar } from './PriceFilterBar'
import { StatsBar } from './StatsBar'
import { WeatherFilterGroup } from './WeatherFilterGroup'
import { AppLink } from './ui/AppLink'

interface Props {
  manifest: Manifest
  settings: Settings
  actions: SettingsActions
}

const panel = 'rounded-xl border border-line bg-surface p-4'

function useView(data: Loadable<PeriodData>, s: Settings, from: string, to: string) {
  return useMemo(
    () => (data.status === 'ready' ? buildPeriodView(data.value, s.zone, s.options, from, to) : null),
    [data, s.zone, s.options, from, to],
  )
}

export function Dashboard({ manifest, settings, actions }: Props) {
  const today = getOsloTodayDate()
  const [range, setRange] = useState({ from: today, to: today })
  const { zone, options, weather, unit } = settings
  const max = manifest.zones[zone]?.to ?? today
  const to = range.to > max ? max : range.to
  const from = range.from > to ? to : range.from < MIN_START_DATE ? MIN_START_DATE : range.from
  const data = usePeriodData(zone, from, to, manifest)
  const view = useView(data, settings, from, to)
  const showSpot = options.support !== 'none' || options.includeGridFee || options.includeMarkup

  return (
    <div className="mx-auto grid max-w-6xl gap-4 p-4 lg:grid-cols-[300px_1fr]">
      <aside className="flex flex-col gap-4">
        <section className={panel}>
          <PriceFilterBar zone={zone} onZoneChange={actions.setZone} options={options} onChange={actions.patchOptions} />
        </section>
        <section className={panel}>
          <h2 className="mb-2 text-sm font-medium">Vær</h2>
          <WeatherFilterGroup options={weather} singleDay={from === to} onChange={actions.patchWeather} />
        </section>
      </aside>
      <main className={`${panel} flex min-w-0 flex-col gap-5`}>
        <DateRangePicker from={from} to={to} min={MIN_START_DATE} max={max} today={today} onChange={(f, t) => setRange({ from: f, to: t })} />
        <h2 className="text-xl font-semibold">{formatPeriodTitle(from, to, ZONE_LABELS[zone])}</h2>
        {data.status === 'error' && <p role="alert">Kunne ikke hente prisene: {data.message}</p>}
        {data.status === 'loading' && <p className="text-muted">Henter priser …</p>}
        {view && view.chartData.length === 0 && (
          <p className="text-muted">Ingen priser for valgt periode. Kjør <code>npm run sync</code> eller vent på neste synkronisering.</p>
        )}
        {view && view.chartData.length > 0 && (
          <>
            <StatsBar kpis={view.kpis} current={view.current} daily={view.daily} spanDays={view.days} unit={unit}
              hasSupport={options.support !== 'none'} />
            <ChartFrame>
              {(width) => (
                <PowerStepChart data={view.chartData} daily={view.daily} spanDays={view.days} weather={weather}
                  nowMs={Date.now()} showSpot={showSpot} unit={unit} width={width} />
              )}
            </ChartFrame>
          </>
        )}
        <p className="text-xs text-muted">
          Spotpriser fra <AppLink href="https://www.hvakosterstrommen.no">hvakosterstrommen.no</AppLink>, vær fra{' '}
          <AppLink href="https://open-meteo.com">Open-Meteo</AppLink>. Sist oppdatert {formatUpdatedAt(manifest.updatedAt)}.
        </p>
      </main>
    </div>
  )
}
