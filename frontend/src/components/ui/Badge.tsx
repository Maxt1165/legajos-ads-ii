import type { HTMLAttributes } from 'react'
import { classes } from '../../lib/classes'
import type { Tone } from './types'

export function Badge({
  tone = 'neutral',
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      {...props}
      className={classes('ui-badge', `ui-badge--${tone}`, className)}
    />
  )
}
