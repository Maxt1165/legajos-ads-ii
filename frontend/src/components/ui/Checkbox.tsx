import type { ComponentPropsWithRef, ReactNode } from 'react'
import { useId } from 'react'
import { classes } from '../../lib/classes'

export function Checkbox({ label, hint, error, className, ...props }: Omit<ComponentPropsWithRef<'input'>, 'id' | 'type'> & { label: ReactNode; hint?: string; error?: string }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`, props['aria-describedby']].filter(Boolean).join(' ') || undefined
  return <div className="ui-field">
    <label className={classes('ui-checkbox', className)} htmlFor={id}>
      <input {...props} id={id} type="checkbox" aria-describedby={describedBy} aria-invalid={error ? true : props['aria-invalid']} />
      <span>{label}{props.required && <span className="ui-required" aria-hidden="true"> *</span>}</span>
    </label>
    {hint && <p id={`${id}-hint`} className="ui-field__hint">{hint}</p>}
    {error && <p id={`${id}-error`} className="ui-field__error" aria-live="polite">{error}</p>}
  </div>
}
