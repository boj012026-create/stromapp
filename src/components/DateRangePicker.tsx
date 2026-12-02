import { isSameRange, quickRanges, type DateRange } from '../utils/dateRanges'

interface Props {
  from: string
  to: string
  min: string
  max: string
  today: string
  onChange: (from: string, to: string) => void
}

const dateClass = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink tabular-nums'
const btnClass = 'rounded-md border px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40'

interface QuickProps {
  label: string
  range: DateRange | null
  active: boolean
  onPick: (range: DateRange) => void
}

function QuickButton({ label, range, active, onPick }: QuickProps) {
  const style = active ? 'border-accent bg-accent font-medium text-surface' : 'border-line bg-surface hover:border-accent'
  return (
    <button type="button" aria-pressed={active} disabled={range === null} className={`${btnClass} ${style}`}
      onClick={() => range && onPick(range)}>
      {label}
    </button>
  )
}

export function DateRangePicker({ from, to, min, max, today, onChange }: Props) {
  const ranges = quickRanges(today, min, max)
  const pick = (f: string, t: string): void => onChange(f < min ? min : f, t > max ? max : t)
  const quick = ([f, t]: DateRange): void => pick(f, t)

  return (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
      <label className="flex flex-col gap-1 text-xs text-muted">
        Fra
        <input type="date" className={dateClass} value={from} min={min} max={to}
          onChange={(e) => e.target.value && pick(e.target.value, to)} />
      </label>
      <label className="flex flex-col gap-1 text-xs text-muted">
        Til
        <input type="date" className={dateClass} value={to} min={from} max={max}
          onChange={(e) => e.target.value && pick(from, e.target.value)} />
      </label>
      <div className="flex gap-2">
        <QuickButton label="I dag" range={ranges.today} active={isSameRange(ranges.today, from, to)} onPick={quick} />
        <QuickButton label="I morgen" range={ranges.tomorrow} active={isSameRange(ranges.tomorrow, from, to)} onPick={quick} />
        <QuickButton label="Siste 7 dager" range={ranges.last7} active={isSameRange(ranges.last7, from, to)} onPick={quick} />
      </div>
    </div>
  )
}
