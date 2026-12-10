export function AuthDivider() {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center" aria-hidden>
        <p className="w-full border-t border-slate-200" />
      </div>
      <p className="relative flex justify-center text-xs uppercase tracking-wide text-slate-500">
        <span className="bg-white px-2">or</span>
      </p>
    </div>
  )
}