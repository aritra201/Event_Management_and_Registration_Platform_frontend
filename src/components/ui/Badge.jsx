import { cn } from '@/lib/cn'

const variants = {
  gray: 'bg-slate-100 text-slate-700 ring-slate-200',
  green: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-900 ring-amber-200',
  orange: 'bg-orange-50 text-orange-900 ring-orange-200',
  red: 'bg-red-50 text-red-800 ring-red-200',
  darkred: 'bg-red-950 text-red-100 ring-red-900',
  indigo: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
}

/**
 * @param {import('react').HTMLAttributes<HTMLSpanElement> & {
 *   variant?: keyof typeof variants
 * }} props
 */
export function Badge({ className, variant = 'gray', ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}