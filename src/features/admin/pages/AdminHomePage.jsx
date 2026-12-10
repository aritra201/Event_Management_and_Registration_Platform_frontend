import { Link } from 'react-router-dom'

export function AdminHomePage() {
  return (
    <div className="mx-auto max-w-2xl p-6 text-slate-100">
      <h1 className="text-2xl font-semibold">Admin panel</h1>
      <p className="mt-2 text-slate-400">
        Full admin stats and organization management are bonus features — placeholder
        for now.
      </p>
      <Link to="/login" className="mt-4 inline-block text-indigo-300">
        Back to org app
      </Link>
    </div>
  )
}