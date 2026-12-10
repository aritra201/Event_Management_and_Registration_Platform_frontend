import { Eye, EyeOff } from 'lucide-react'
import { forwardRef, useState } from 'react'

import { cn } from '@/lib/cn'

/**
 * @param {import('react').InputHTMLAttributes<HTMLInputElement> & {
 *   error?: string
 * }} props
 */
export const PasswordInput = forwardRef(function PasswordInput(
  { className, error, id, disabled, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="w-full">
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={visible ? 'text' : 'password'}
          disabled={disabled}
          className={cn(
            'w-full rounded-lg border bg-white py-2 pl-3 pr-10 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60',
            error ? 'border-red-400' : 'border-slate-300',
            className,
          )}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700 disabled:opacity-50"
          onClick={() => setVisible((v) => !v)}
          disabled={disabled}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden />
          ) : (
            <Eye className="size-4" aria-hidden />
          )}
        </button>
      </div>
      {error ? (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
})