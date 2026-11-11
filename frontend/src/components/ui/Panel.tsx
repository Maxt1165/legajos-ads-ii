import type { HTMLAttributes } from 'react'
import { classes } from '../../lib/classes'

export function Panel({
  glass = false,
  className,
  ...props
}: HTMLAttributes<HTMLElement> & { glass?: boolean }) {
  return (
    <section
      {...props}
      className={classes('ui-panel', glass && 'ui-panel--glass', className)}
    />
  )
}
