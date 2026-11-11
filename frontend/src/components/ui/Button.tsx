import type { ComponentPropsWithRef } from 'react'
import { classes } from '../../lib/classes'
import type { ButtonVariant } from './types'

export function Button({
  variant = 'primary',
  type = 'button',
  className,
  ...props
}: ComponentPropsWithRef<'button'> & { variant?: ButtonVariant }) {
  return (
    <button
      {...props}
      type={type}
      className={classes('ui-button', `ui-button--${variant}`, className)}
    />
  )
}
