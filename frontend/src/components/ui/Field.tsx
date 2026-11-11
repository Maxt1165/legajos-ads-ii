import type { InputHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'
import { classes } from '../../lib/classes'

export type FieldProps = { label: string; hint?: string; error?: string; required?: boolean }
type ControlProps = {
  id?: string
  className?: string
  'aria-describedby'?: string
  'aria-invalid'?: InputHTMLAttributes<HTMLInputElement>['aria-invalid']
}

/** Etiqueta visible e IDs estables; ayuda y error asociados al control. */
export function Field({
  label,
  hint,
  error,
  required,
  children,
}: FieldProps & { children: (props: ControlProps) => ReactNode }) {
  const id = useId()
  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={id}>
        {label}{required && <span className="ui-required" aria-hidden="true"> *</span>}
      </label>
      {children({
        id,
        'aria-describedby':
          [hint && `${id}-hint`, error && `${id}-error`]
            .filter(Boolean)
            .join(' ') || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && (
        <p id={`${id}-hint`} className="ui-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="ui-field__error" aria-live="polite">
          {error}
        </p>
      )}
    </div>
  )
}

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

