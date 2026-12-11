import { cn } from '@/lib/cn'

/**
 * @param {{
 *   icon?: import('react').ReactNode
 *   title: string
 *   description?: string
 *   action?: import('react').ReactNode
 *   className?: string
 *   variant?: 'light' | 'dark'
 * }} props
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  variant = 'light',
}) {
  const dark = variant === 'dark'
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center',
        dark
          ? 'border-slate-700 bg-slate-800/50'
          : 'border-slate-300 bg-white',
        className,
      )}
    >
      {icon ? (
        <div
          className={cn(
            'mb-4 flex size-12 items-center justify-center rounded-full',
            dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500',
          )}
        >
          {icon}
        </div>
      ) : null}
      <h3
        className={cn(
          'text-base font-semibold',
          dark ? 'text-slate-100' : 'text-slate-900',
        )}
      >
        {title}
      </h3>
      {description ? (
        <p
          className={cn(
            'mt-2 max-w-sm text-sm',
            dark ? 'text-slate-400' : 'text-slate-600',
          )}
        >
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}