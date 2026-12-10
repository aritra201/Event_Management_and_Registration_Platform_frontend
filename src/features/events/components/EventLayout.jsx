import { AlertTriangle } from 'lucide-react'
import { NavLink, Outlet, useParams } from 'react-router-dom'

import { PageSpinner } from '@/components/PageSpinner'
import { EVENT_STATUS } from '@/constants/api'
import { EventStatusBadge } from '@/features/events/components/EventStatusBadge'
import { useEvent } from '@/features/events/hooks'
import { cn } from '@/lib/cn'

const TABS = [
  { suffix: '', label: 'Overview', end: true },
  { suffix: 'edit', label: 'Details' },
  { suffix: 'landing', label: 'Landing page' },
  { suffix: 'form', label: 'Form' },
  { suffix: 'tickets', label: 'Tickets' },
  { suffix: 'participants', label: 'Participants' },
]

export function EventLayout() {
  const { eventId } = useParams()
  const { data: event, isLoading, isError } = useEvent(eventId)

  if (isLoading) return <PageSpinner label="Loading event…" />
  if (isError || !event) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-900">
        Event not found or you don&apos;t have access.
      </div>
    )
  }

  const base = `/events/${eventId}`

  return (
    <div className="mx-auto max-w-5xl">
      {event.status === EVENT_STATUS.TAKEN_DOWN ? (
        <div className="mb-4 flex gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          This event was taken down by the platform admin.
        </div>
      ) : null}

      <header className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-2xl font-semibold text-slate-900">
              {event.name}
            </h1>
            <EventStatusBadge
              status={event.status}
              registrationsClosed={event.registrations_closed}
            />
          </div>
          {event.category ? (
            <p className="mt-1 text-sm text-slate-500">{event.category}</p>
          ) : null}
        </div>
      </header>

      <nav
        className="-mx-1 mt-4 flex gap-1 overflow-x-auto pb-1"
        aria-label="Event sections"
      >
        {TABS.map(({ suffix, label, end }) => {
          const to = suffix ? `${base}/${suffix}` : base
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100',
                )
              }
            >
              {label}
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-6">
        <Outlet context={{ event }} />
      </div>
    </div>
  )
}