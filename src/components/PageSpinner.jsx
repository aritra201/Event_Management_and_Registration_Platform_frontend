export function PageSpinner({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-600">
      <span
        className="size-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"
        aria-hidden
      />
      <p className="text-sm">{label}</p>
    </div>
  )
}