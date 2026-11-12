import type { ComponentPropsWithRef } from 'react'
import type { FieldProps } from './Field'
import { Field } from './Field'
import { controlProps } from './controlProps'

export function Select({
  label,
  hint,
  error,
  children,
  ...props
}: Omit<ComponentPropsWithRef<'select'>, 'id'> & FieldProps) {
  return (
    <Field label={label} hint={hint} error={error} required={props.required}>
      {(field) => (
        <select {...props} {...controlProps(props, field)}>
          {children}
        </select>
      )}
    </Field>
  )
}
