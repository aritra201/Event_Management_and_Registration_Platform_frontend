import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

/**
 * @param {{
 *   page: number
 *   totalPages: number
 *   onPageChange: (page: number) => void
 *   className?: string
 *   variant?: 'light' | 'dark'
 * }} props
 */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  className,
  variant = 'light',
}) {
  if (!totalPages || totalPages <= 1) return null

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t pt-4',
        variant === 'dark' ? 'border-slate-700' : 'border-slate-200',
        className,
      )}
    >
      <p
        className={cn(
          'text-sm',
          variant === 'dark' ? 'text-slate-400' : 'text-slate-600',
        )}
      >
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}