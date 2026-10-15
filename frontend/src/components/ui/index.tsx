import { useId } from 'react'
import type {
  ButtonHTMLAttributes,
  ComponentPropsWithRef,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'
const classes = (...values: (string | undefined | false)[]) =>
  values.filter(Boolean).join(' ')

/** Tipo seguro por defecto; conservar atributos y eventos nativos. */
export function Button({
  variant = 'primary',
  type = 'button',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      {...props}
      type={type}
      className={classes('ui-button', `ui-button--${variant}`, className)}
    />
  )
}

export function ButtonGroup({
  label,
  className,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'aria-label'> & {
  label: string
}) {
  return (
    <div
      {...props}
      role="group"
      aria-label={label}
      className={classes('ui-button-group', className)}
    />
  )
}

type FieldProps = { label: string; hint?: string; error?: string; required?: boolean }
type ControlProps = {
  id?: string
  className?: string
  'aria-describedby'?: string
  'aria-invalid'?: InputHTMLAttributes<HTMLInputElement>['aria-invalid']
}

/** Etiqueta visible e IDs estables; ayuda y error asociados al control. */
function Field({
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

function controlProps(native: ControlProps, field: ControlProps) {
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

/** Vidrio opcional con alternativa opaca en CSS. */
export function Panel({
  glass = false,
  className,
  ...props
}: HTMLAttributes<HTMLElement> & { glass?: boolean }) {
  return (
    <section
      {...props}
      className={classes('ui-panel', glass && 'ui-panel--glass', className)}
    />
  )
}

/** El texto comunica el estado además del color. */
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

/** Avisos con significado textual y región accesible. */
export function Notice({
  tone = 'info',
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { tone?: Tone }) {
  return (
    <div
      {...props}
      role={tone === 'danger' ? 'alert' : 'status'}
      className={classes('ui-notice', `ui-notice--${tone}`, className)}
    />
  )
}

export function EmptyState({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="ui-empty">
      <h3>{title}</h3>
      <div className="ui-muted">{children}</div>
    </div>
  )
}
