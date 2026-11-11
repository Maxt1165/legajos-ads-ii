import type { ReactNode } from 'react'

export function EmptyState({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="ui-empty">
      <h3>{title}</h3>
      <div className="ui-muted">{children}</div>
    </div>
  )
}
