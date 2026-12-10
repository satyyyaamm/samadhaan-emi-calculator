import { AlertCircle } from 'lucide-react'
import type { InputHTMLAttributes, Ref } from 'react'
import { cn } from '../../lib/cn.ts'

type TextFieldProps = {
  id: string
  label: string
  value: string
  hint: string
  error?: string
  prefix?: string
  suffix?: string
  form: string
  inputRef?: Ref<HTMLInputElement>
  onValueChange: (value: string) => void
  onFieldBlur: () => void
} & Pick<InputHTMLAttributes<HTMLInputElement>, 'inputMode' | 'maxLength' | 'autoComplete'>

export function TextField({
  id,
  label,
  value,
  hint,
  error,
  prefix,
  suffix,
  form,
  inputRef,
  onValueChange,
  onFieldBlur,
  inputMode,
  maxLength,
  autoComplete = 'off',
}: TextFieldProps) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = error ? `${hintId} ${errorId}` : hintId

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-2">
        {prefix ? (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
            {prefix}
          </span>
        ) : null}
        <input
          ref={inputRef}
          id={id}
          form={form}
          value={value}
          inputMode={inputMode}
          maxLength={maxLength}
          autoComplete={autoComplete}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          data-1p-ignore="true"
          data-lpignore="true"
          onChange={(event) => onValueChange(event.target.value)}
          onBlur={onFieldBlur}
          className={cn(
            'h-12 w-full rounded-lg border bg-card text-base text-foreground tabular-nums',
            prefix ? 'pl-8' : 'pl-3',
            suffix ? 'pr-10' : 'pr-3',
            error ? 'border-danger' : 'border-border',
          )}
        />
        {suffix ? (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">
            {suffix}
          </span>
        ) : null}
      </div>
      <p id={hintId} className="mt-2 text-sm leading-5 text-muted">
        {hint}
      </p>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 flex items-start gap-2 text-sm leading-5 text-danger">
          <AlertCircle aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
