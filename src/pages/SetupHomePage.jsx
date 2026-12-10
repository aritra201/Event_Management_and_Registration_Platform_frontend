export function SetupHomePage() {
  const apiBase = import.meta.env.VITE_API_BASE_URL ?? '(not set)'

  return (
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-indigo-600">
        EMRP Frontend
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">
        Project initialized
      </h1>
      <p className="mt-4 text-slate-600">
        Vite, React, Tailwind, React Query, React Router, and the core folder
        layout from the implementation guide are in place. Next module:{' '}
        <strong className="font-medium text-slate-800">Auth & app shell</strong>
        .
      </p>
      <dl className="mt-8 rounded-xl border border-slate-200 bg-white p-4 text-left text-sm shadow-sm">
        <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
          <dt className="shrink-0 font-medium text-slate-500">Dev server</dt>
          <dd className="font-mono text-slate-800">http://localhost:3000</dd>
        </div>
        <div className="mt-3 flex flex-col gap-1 border-t border-slate-100 pt-3 sm:flex-row sm:gap-4">
          <dt className="shrink-0 font-medium text-slate-500">API base URL</dt>
          <dd className="break-all font-mono text-slate-800">{apiBase}</dd>
        </div>
      </dl>
    </main>
  )
}