import type { ReactNode } from 'react'
import { useId } from 'react'
import type { ControlProps } from './controlProps'

export type FieldProps = { label: string; hint?: string; error?: string; required?: boolean }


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

