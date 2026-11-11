import type { HTMLAttributes } from 'react'
import { classes } from '../../lib/classes'
import type { Tone } from './types'

export function Notice({
  tone = 'info',
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { tone?: Tone }) {
  return (
    <div
      {...props}
      role={tone === 'danger' ? 'alert' : 'status'}
      className={classes('ui-notice', `ui-notice--${tone}`, className)}
    />
  )
}
