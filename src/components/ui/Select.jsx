import { cn } from '@/lib/cn'

/**
 * @param {import('react').SelectHTMLAttributes<HTMLSelectElement> & {
 *   error?: string
 * }} props
 */
export function Select({ className, error, id, children, ...props }) {
  return (
    <div className="w-full">
      <select
        id={id}
        className={cn(
          'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
          error ? 'border-red-400' : 'border-slate-300',
          className,
        )}
        aria-invalid={error ? true : undefined}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}