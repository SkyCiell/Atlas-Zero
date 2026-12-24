import { useId } from 'react'
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { AlertIcon, CloseIcon, SearchIcon } from './Icons'

interface FieldBase {
  label?: string
  hint?: string
  error?: string
  containerClassName?: string
}

export function TextField({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & FieldBase) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const errorId = error ? `${fieldId}-err` : undefined
  const hintId = hint ? `${fieldId}-hint` : undefined

  return (
    <div className={cn('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label htmlFor={fieldId} className="font-display text-[12.5px] font-medium text-slate">
          {label}
        </label>
      )}
      <input
        id={fieldId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={[errorId, hintId].filter(Boolean).join(' ') || undefined}
        className={cn(
          'w-full min-h-[46px] rounded-none bg-transparent border-0 border-b px-0 py-2.5 text-[15.5px] text-ink placeholder:text-ash/75 transition-colors focus-visible:outline-none',
          error ? 'border-danger focus-visible:border-danger' : 'border-hairline-strong hover:border-ink focus-visible:border-ink',
          className,
        )}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 text-[12.5px] text-danger pt-1">
          <AlertIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {!error && hint && <p id={hintId} className="text-[12.5px] text-ash pt-0.5">{hint}</p>}
    </div>
  )
}

export function QueryField({
  label,
  value,
  onClear,
  id,
  className,
  containerClassName,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & FieldBase & { onClear?: () => void }) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const hasValue = Boolean(value && String(value).length > 0)

  return (
    <div className={cn('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label htmlFor={fieldId} className="font-display text-[12.5px] font-medium text-slate">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <SearchIcon className="w-4 h-4 text-ash pointer-events-none absolute left-0" />
        <input
          id={fieldId}
          type="search"
          value={value}
          className={cn(
            'w-full min-h-[46px] rounded-none bg-transparent border-0 border-b border-hairline-strong hover:border-ink focus-visible:border-ink focus-visible:outline-none pl-7 pr-9 py-2.5 text-[15px] text-ink placeholder:text-ash/70 transition-colors [&::-webkit-search-cancel-button]:hidden',
            className,
          )}
          {...props}
        />
        {hasValue && onClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search query"
            className="absolute right-0 inline-flex h-[38px] w-[38px] items-center justify-center text-ash hover:text-ink cursor-pointer"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}

export function AreaField({
  label,
  error,
  id,
  rows = 3,
  className,
  containerClassName,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldBase) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <div className={cn('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label htmlFor={fieldId} className="font-display text-[12.5px] font-medium text-slate">
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        rows={rows}
        className={cn(
          'w-full rounded-none bg-transparent border-0 border-b px-0 py-2.5 text-[15px] leading-[1.6] text-ink placeholder:text-ash/75 transition-colors resize-y focus-visible:outline-none',
          error ? 'border-danger' : 'border-hairline-strong hover:border-ink focus-visible:border-ink',
          className,
        )}
        {...props}
      />
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-[12.5px] text-danger pt-1">
          <AlertIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

export function SelectField({
  label,
  id,
  options,
  className,
  containerClassName,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & FieldBase & { options: Array<{ value: string; label: string }> }) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <div className={cn('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label htmlFor={fieldId} className="font-display text-[12.5px] font-medium text-slate">
          {label}
        </label>
      )}
      <select
        id={fieldId}
        className={cn(
          'min-h-[44px] rounded-none bg-transparent border-0 border-b border-hairline-strong hover:border-ink focus-visible:border-ink focus-visible:outline-none pr-6 py-2 text-[14.5px] text-ink cursor-pointer',
          className,
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-paper text-ink">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
