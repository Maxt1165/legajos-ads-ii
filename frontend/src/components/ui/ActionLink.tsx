import type { ComponentPropsWithRef } from 'react'
import { classes } from '../../lib/classes'
import type { ButtonVariant } from './types'

/** Navigation/download semantics with the same visual variants as Button. */
export function ActionLink({ variant = 'primary', className, ...props }: ComponentPropsWithRef<'a'> & { variant?: ButtonVariant }) {
  return <a {...props} className={classes('ui-button', `ui-button--${variant}`, className)} />
}
