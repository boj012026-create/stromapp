interface Props {
  label: string
  value: string
  unit: string
  strong?: boolean
  note?: string
  indicator?: 'good' | 'bad'
}

export function KpiCard({ label, value, unit, strong = false, note, indicator }: Props) {
  return (
    <div className="rounded-lg border border-line bg-bg/60 p-3">
      <dt className="flex items-center gap-1.5 text-xs text-muted">
        {indicator && <span aria-hidden className={`size-2 rounded-full ${indicator === 'good' ? 'bg-good' : 'bg-bad'}`} />}
        {label}
      </dt>
      <dd>
        <span className={`tabular-nums ${strong ? 'text-3xl font-semibold text-accent' : 'text-xl font-medium'}`}>{value}</span>
        <span className="ml-1 text-xs text-muted">{unit}</span>
        {note && <span className="mt-0.5 block text-xs text-muted">{note}</span>}
      </dd>
    </div>
  )
}
