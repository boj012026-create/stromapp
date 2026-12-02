import type { WeatherOptions } from '../types/priceConfig'
import { CheckboxOption } from './ui/CheckboxOption'

interface Props {
  options: WeatherOptions
  singleDay: boolean
  onChange: (patch: Partial<WeatherOptions>) => void
}

export function WeatherFilterGroup({ options, singleDay, onChange }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <CheckboxOption label="Temperatur (°C)" checked={options.temperature} onChange={(v) => onChange({ temperature: v })} />
      <CheckboxOption label="Vind (m/s)" checked={options.wind} onChange={(v) => onChange({ wind: v })} />
      <CheckboxOption label="Værikon (kun ved én dag)" checked={options.icons} disabled={!singleDay} onChange={(v) => onChange({ icons: v })} />
    </div>
  )
}
