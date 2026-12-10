import { cn } from '@/lib/cn'

/**
 * @param {import('react').TextareaHTMLAttributes<HTMLTextAreaElement> & {
 *   error?: string
 * }} props
 */
export function Textarea({ className, error, id, ...props }) {
  return (
    <div className="w-full">
      <textarea
        id={id}
        className={cn(
          'min-h-[96px] w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
          error ? 'border-red-400' : 'border-slate-300',
          className,
        )}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}