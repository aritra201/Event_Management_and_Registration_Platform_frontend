import { Link } from 'react-router-dom'

import { useAuthContext } from '@/app/AuthProvider'
import { Button } from '@/components/ui/Button'

export function DashboardPage() {
  const { organization } = useAuthContext()
  const showLogoBanner = organization && !organization.logo_url

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Summary stats and recent activity will be implemented in a later module.
      </p>

      {showLogoBanner ? (
        <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
          <p className="font-medium">Complete your profile</p>
          <p className="mt-1">
            Upload your organization logo from Profile (uploads require a signed-in
            account).
          </p>
          <Link to="/profile" className="mt-3 inline-block">
            <Button variant="secondary" size="sm">
              Go to profile
            </Button>
          </Link>
        </div>
      ) : null}

      <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        No events yet — the event list and create flow come in the next module.
      </div>
    </div>
  )
}