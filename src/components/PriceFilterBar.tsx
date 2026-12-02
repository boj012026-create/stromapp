import { SUPPORT_MONTHLY_CAP_KWH, ZONE_LABELS, ZONE_LIST } from '../config/powerConfig'
import type { PriceOptions, SupportScheme, Zone } from '../types/priceConfig'
import { CheckboxOption } from './ui/CheckboxOption'
import { NumberField } from './ui/NumberField'

interface Props {
  zone: Zone
  onZoneChange: (zone: Zone) => void
  options: PriceOptions
  onChange: (patch: Partial<PriceOptions>) => void
}

const SUPPORT_LABELS: Record<SupportScheme, string> = {
  none: 'Ingen støtte (spotpris)',
  stromstotte: 'Strømstøtte (2026)',
  norgespris: 'Norgespris (2026)',
}

const selectClass = 'w-full rounded-md border border-line bg-bg px-2.5 py-2 text-sm text-ink'

export function PriceFilterBar({ zone, onZoneChange, options: o, onChange }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <label className="mb-2 flex flex-col gap-1 text-sm font-medium">
        Prisområde
        <select className={selectClass} value={zone} onChange={(e) => onZoneChange(e.target.value as Zone)}>
          {ZONE_LIST.map((z) => <option key={z} value={z}>{ZONE_LABELS[z]}</option>)}
        </select>
      </label>
      <label className="mb-1 flex flex-col gap-1 text-sm font-medium">
        Støtteordning
        <select className={selectClass} value={o.support} onChange={(e) => onChange({ support: e.target.value as SupportScheme })}>
          {(Object.keys(SUPPORT_LABELS) as SupportScheme[]).map((s) => <option key={s} value={s}>{SUPPORT_LABELS[s]}</option>)}
        </select>
      </label>
      {o.support !== 'none' && (
        <p className="mb-2 text-xs leading-relaxed text-muted">
          Gjelder husholdninger inntil {SUPPORT_MONTHLY_CAP_KWH.toLocaleString('nb-NO')} kWh per måned, ikke hytter og
          fritidsbolig. Over taket gjelder spotpris.
        </p>
      )}
      <CheckboxOption label="Forbruksavgift (el-avgift)" checked={o.includeConsumptionTax} onChange={(v) => onChange({ includeConsumptionTax: v })}>
        <CheckboxOption label="Finnmark / Nord-Troms (husholdning)" checked={o.finnmarkNordTroms} onChange={(v) => onChange({ finnmarkNordTroms: v })} />
      </CheckboxOption>
      <CheckboxOption label="Enova-avgift" checked={o.includeEnova} onChange={(v) => onChange({ includeEnova: v })} />
      <CheckboxOption label="Nettleie (energiledd)" checked={o.includeGridFee} onChange={(v) => onChange({ includeGridFee: v })}>
        <NumberField label="Dag (virkedag 06–22)" value={o.gridDayOre} onChange={(v) => onChange({ gridDayOre: v })} />
        <NumberField label="Natt, helg og helligdag" value={o.gridNightOre} onChange={(v) => onChange({ gridNightOre: v })} />
      </CheckboxOption>
      <CheckboxOption label="Påslag fra strømselskap" checked={o.includeMarkup} onChange={(v) => onChange({ includeMarkup: v })}>
        <NumberField label="Påslag" value={o.markupOre} onChange={(v) => onChange({ markupOre: v })} step={0.1} />
      </CheckboxOption>
      <CheckboxOption
        label={zone === 'NO4' ? 'MVA (0 % i NO4)' : 'MVA (25 %)'}
        checked={o.includeVat && zone !== 'NO4'}
        disabled={zone === 'NO4'}
        onChange={(v) => onChange({ includeVat: v })}
      />
    </div>
  )
}
