import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Måler tilgjengelig bredde og gir den til grafen (faste høyder gir forutsigbar layout). */
export function ChartFrame({ children }: { children: (width: number) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref} className="w-full">{width > 0 ? children(width) : <div className="h-85" />}</div>
}
