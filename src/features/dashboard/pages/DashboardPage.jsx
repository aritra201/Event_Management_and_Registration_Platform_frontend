import { Link } from 'react-router-dom'

import { useAuthContext } from '@/app/AuthProvider'
import { PageSpinner } from '@/components/PageSpinner'
import { Button } from '@/components/ui/Button'
import { EventStatusBadge } from '@/features/events/components/EventStatusBadge'
import { useDashboardSummary } from '@/features/dashboard/hooks'
import { formatDate, formatDateTime } from '@/lib/format'

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
    </div>
  )
}

export function DashboardPage() {
  const { organization } = useAuthContext()
  const { data, isLoading, isError } = useDashboardSummary()
  const showLogoBanner = organization && !organization.logo_url

  if (isLoading) return <PageSpinner label="Loading dashboard…" />
  if (isError || !data) {
    return (
      <p className="text-sm text-red-600">Could not load dashboard summary.</p>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview for {organization?.name ?? 'your organization'}.
          </p>
        </div>
        <Link to="/events/new">
          <Button>Create event</Button>
        </Link>
      </div>

      {showLogoBanner ? (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
          <p className="font-medium">Complete your profile</p>
          <p className="mt-1">Upload your organization logo from Profile.</p>
          <Link to="/profile" className="mt-3 inline-block">
            <Button variant="secondary" size="sm">
              Go to profile
            </Button>
          </Link>
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total events" value={data.totalEvents} />
        <StatCard label="Active events" value={data.activeEvents} />
        <StatCard label="Total registrations" value={data.totalRegistrations} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <EventListCard title="Upcoming events" events={data.upcomingEvents} empty="No upcoming events." />
        <EventListCard title="Past events" events={data.pastEvents} empty="No past events yet." />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Recent registrations</h2>
        {data.recentRegistrations?.length ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {data.recentRegistrations.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{r.full_name}</p>
                  <p className="text-slate-500">
                    {r.event?.name} · {r.ticket_category?.name}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <p className="font-mono">{r.registration_code}</p>
                  <p>{formatDateTime(r.created_at)}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-500">No registrations yet.</p>
        )}
      </section>
    </div>
  )
}

/** @param {{ title: string, events: Array<Record<string, unknown>>, empty: string }} props */
function EventListCard({ title, events, empty }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      {events?.length ? (
        <ul className="mt-4 space-y-3">
          {events.map((ev) => (
            <li key={ev.id}>
              <Link
                to={`/events/${ev.id}`}
                className="block rounded-lg border border-slate-100 p-3 hover:bg-slate-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-slate-900">{ev.name}</p>
                  <EventStatusBadge status={ev.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {ev.start_date ? formatDate(ev.start_date) : 'Date TBD'}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-500">{empty}</p>
      )}
    </div>
  )
}