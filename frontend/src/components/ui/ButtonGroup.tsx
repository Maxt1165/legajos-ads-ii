import type { HTMLAttributes } from 'react'
import { classes } from '../../lib/classes'

export function ButtonGroup({
  label,
  className,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'aria-label'> & {
  label: string
}) {
  return (
    <div
      {...props}
      role="group"
      aria-label={label}
      className={classes('ui-button-group', className)}
    />
  )
}
