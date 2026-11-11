import type { ComponentPropsWithRef } from 'react'
import type { FieldProps } from './Field'
import { Field, controlProps } from './Field'

export function Input({
  label,
  hint,
  error,
  ...props
}: Omit<ComponentPropsWithRef<'input'>, 'id'> & FieldProps) {
  return (
    <Field label={label} hint={hint} error={error} required={props.required}>
      {(field) => <input {...props} {...controlProps(props, field)} />}
    </Field>
  )
}
