import { Building2, CalendarDays, Users } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { useAuthContext } from '@/app/AuthProvider'
import { PageSpinner } from '@/components/PageSpinner'
import { Button } from '@/components/ui/Button'
import { AdminEventsPanel } from '@/features/admin/components/AdminEventsPanel'
import { AdminOrganizationsPanel } from '@/features/admin/components/AdminOrganizationsPanel'
import { useAdminStats } from '@/features/admin/hooks'
import { logoutRequest } from '@/features/auth/api'
import { getApiMessage } from '@/lib/errors'
import { cn } from '@/lib/cn'

function AdminStatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-5">
      <div className="flex items-center gap-3 text-slate-400">
        <Icon className="h-5 w-5 shrink-0 text-indigo-300" aria-hidden />
        <p className="text-sm">{label}</p>
      </div>
      <p className="mt-3 text-3xl font-semibold text-slate-100">{value ?? '—'}</p>
    </div>
  )
}

const TABS = [
  { id: 'organizations', label: 'Organizations' },
  { id: 'events', label: 'Events' },
]

export function AdminHomePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') === 'events' ? 'events' : 'organizations'
  const { user, signOutLocal } = useAuthContext()
  const { data: stats, isLoading: statsLoading, isError: statsError } = useAdminStats()
  const [signingOut, setSigningOut] = useState(false)

  function setTab(next) {
    const params = new URLSearchParams(searchParams)
    if (next === 'organizations') params.delete('tab')
    else params.set('tab', next)
    setSearchParams(params, { replace: true })
  }

  async function endAdminSession(loginPath) {
    setSigningOut(true)
    try {
      await logoutRequest()
    } catch (err) {
      toast.error(getApiMessage(err))
    } finally {
      signOutLocal()
      setSigningOut(false)
      navigate(loginPath, { replace: true })
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 text-slate-100">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Platform admin</h1>
          <p className="mt-1 text-sm text-slate-400">
            Signed in as {user?.email ?? 'admin'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={signingOut}
            onClick={() => endAdminSession('/login')}
          >
            Organization app
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={signingOut}
            onClick={() => endAdminSession('/admin/login')}
          >
            Sign out
          </Button>
        </div>
      </header>

      {statsLoading ? (
        <PageSpinner label="Loading platform stats…" />
      ) : statsError ? (
        <p className="text-sm text-red-300">Could not load platform stats.</p>
      ) : (
        <section className="grid gap-4 sm:grid-cols-3">
          <AdminStatCard
            icon={Building2}
            label="Organizations"
            value={stats?.totalOrganizations}
          />
          <AdminStatCard icon={CalendarDays} label="Events" value={stats?.totalEvents} />
          <AdminStatCard
            icon={Users}
            label="Confirmed registrations"
            value={stats?.totalRegistrations}
          />
        </section>
      )}

      <div>
        <div className="flex gap-1 border-b border-slate-700">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={cn(
                '-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors',
                tab === t.id
                  ? 'border-indigo-400 text-indigo-200'
                  : 'border-transparent text-slate-400 hover:text-slate-200',
              )}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="pt-6">
          {tab === 'events' ? <AdminEventsPanel /> : <AdminOrganizationsPanel />}
        </div>
      </div>
    </div>
  )
}