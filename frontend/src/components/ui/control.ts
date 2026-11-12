import type { InputHTMLAttributes } from 'react'
import { classes } from '../../lib/classes'

export type ControlProps = {
  id?: string
  className?: string
  'aria-describedby'?: string
  'aria-invalid'?: InputHTMLAttributes<HTMLInputElement>['aria-invalid']
}

/** Combina los props del control nativo con los del Field (IDs y aria-*). */
export function controlProps(native: ControlProps, field: ControlProps) {
  return {
    ...field,
    'aria-describedby':
      [field['aria-describedby'], native['aria-describedby']]
        .filter(Boolean)
        .join(' ') || undefined,
    'aria-invalid': field['aria-invalid'] ?? native['aria-invalid'],
    className: classes('ui-control', native.className),
  }
}
