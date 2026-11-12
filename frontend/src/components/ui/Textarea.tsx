import type { ComponentPropsWithRef } from 'react'
import type { FieldProps } from './Field'
import { Field } from './Field'
import { controlProps } from './controlProps'

export function Textarea({
  label,
  hint,
  error,
  ...props
}: Omit<ComponentPropsWithRef<'textarea'>, 'id'> & FieldProps) {
  return (
    <Field label={label} hint={hint} error={error} required={props.required}>
      {(field) => <textarea {...props} {...controlProps(props, field)} />}
    </Field>
  )
}
