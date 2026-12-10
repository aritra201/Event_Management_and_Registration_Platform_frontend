import { cn } from '@/lib/cn'

/**
 * @param {{
 *   categories: Array<Record<string, unknown>>
 *   value: number | string
 *   onChange: (id: number) => void
 *   error?: string
 *   name: string
 * }} props
 */
export function TicketCategoryPicker({
  categories,
  value,
  onChange,
  error,
  name,
}) {
  const sorted = [...categories].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  )

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-slate-900">
        Choose a ticket <span className="text-red-600">*</span>
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {sorted.map((cat) => {
          const remaining = Number(cat.remaining ?? 0)
          const soldOut = remaining <= 0
          const selected = String(value) === String(cat.id)
          return (
            <label
              key={cat.id}
              className={cn(
                'relative flex cursor-pointer flex-col rounded-xl border p-4 transition',
                soldOut && 'cursor-not-allowed opacity-60',
                selected
                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/30'
                  : 'border-slate-200 bg-white hover:border-slate-300',
              )}
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                value={cat.id}
                disabled={soldOut}
                checked={selected}
                onChange={() => onChange(Number(cat.id))}
              />
              <span className="font-semibold text-slate-900">{cat.name}</span>
              {cat.description ? (
                <span className="mt-1 text-sm text-slate-600">{cat.description}</span>
              ) : null}
              <span
                className={cn(
                  'mt-2 text-xs font-medium',
                  soldOut ? 'text-red-600' : remaining <= 10 ? 'text-amber-700' : 'text-slate-500',
                )}
              >
                {urgency(remaining)}
              </span>
            </label>
          )
        })}
      </div>
      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}

function urgency(remaining) {
  if (remaining <= 0) return 'Sold out'
  if (remaining <= 10) return `${remaining} left — almost full`
  return `${remaining} left`
}