interface Props {
  label: string
  value: number
  onChange: (value: number) => void
  suffix?: string
  step?: number
}

export function NumberField({ label, value, onChange, suffix = 'øre/kWh', step = 0.5 }: Props) {
  return (
    <label className="flex flex-col gap-0.5 text-xs text-muted">
      {label}
      <span className="flex items-center gap-1.5">
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step={step}
          value={value}
          onChange={(e) => onChange(Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : 0)}
          className="w-20 rounded-md border border-line bg-bg px-2 py-1 text-sm text-ink tabular-nums"
        />
        {suffix}
      </span>
    </label>
  )
}
