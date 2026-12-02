import type { ReactNode } from 'react'

export function AppLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-accent underline decoration-line underline-offset-2 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-accent"
    >
      {children}
    </a>
  )
}
