import type { ReactNode } from 'react'

interface Props {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  children?: ReactNode
}

export function CheckboxOption({ label, checked, onChange, disabled = false, children }: Props) {
  const childrenActive = checked && !disabled
  return (
    <div className={disabled ? 'opacity-50' : ''}>
      <label className="flex min-h-8 cursor-pointer items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="size-4 accent-accent"
        />
        {label}
      </label>
      {children ? (
        <div
          inert={!childrenActive}
          className={`mb-1 ml-2 flex flex-wrap gap-2 border-l-2 border-line pl-3 ${childrenActive ? '' : 'pointer-events-none opacity-40'}`}
        >
          {children}
        </div>
      ) : null}
    </div>
  )
}
