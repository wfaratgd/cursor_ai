import type { InputHTMLAttributes } from 'react'

export interface ToggleSwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Whether the toggle is on */
  checked?: boolean
  /** Label for accessibility (visually hidden if labelProvided) */
  'aria-label': string
  /** Optional visible label */
  label?: React.ReactNode
}

export function ToggleSwitch({
  checked = false,
  label,
  className = '',
  'aria-label': ariaLabel,
  id,
  ...props
}: ToggleSwitchProps) {
  const inputId = id ?? `toggle-${Math.random().toString(36).slice(2)}`

  return (
    <label
      htmlFor={inputId}
      className={`inline-flex cursor-pointer items-center gap-3 ${className}`}
    >
      <span className="relative inline-flex shrink-0">
        <input
          id={inputId}
          type="checkbox"
          role="switch"
          checked={checked}
          aria-label={ariaLabel}
          className="peer sr-only"
          {...props}
        />
        <span
          className="block h-6 w-11 rounded-full bg-gray-300 dark:bg-gray-600 transition-colors duration-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 peer-focus:ring-offset-2 dark:peer-focus:ring-offset-gray-900 peer-checked:bg-blue-600 dark:peer-checked:bg-blue-500"
          aria-hidden
        />
        <span
          className="absolute left-1 top-1 size-4 rounded-full bg-white shadow-sm transition-transform duration-200 peer-checked:translate-x-5"
          aria-hidden
        />
      </span>
      {label && (
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </span>
      )}
    </label>
  )
}
