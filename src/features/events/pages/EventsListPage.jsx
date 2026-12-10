import { CalendarDays, ExternalLink, Plus, Search } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { EmptyState } from '@/components/EmptyState'
import { Pagination } from '@/components/Pagination'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { EVENT_STATUS } from '@/constants/api'
import { EventStatusBadge } from '@/features/events/components/EventStatusBadge'
import { useEventsList } from '@/features/events/hooks'
import { useDebounce } from '@/hooks/useDebounce'
import { formatDate } from '@/lib/format'

function ListSkeleton() {
  return (
    <ul className="space-y-3">
      {[1, 2, 3].map((i) => (
        <li
          key={i}
          className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
        />
      ))}
    </ul>
  )
}

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...Object.values(EVENT_STATUS).map((s) => ({
    value: s,
    label: s.replace('_', ' '),
  })),
]

export function EventsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const qRaw = searchParams.get('q') ?? ''
  const q = useDebounce(qRaw, 400)
  const status = searchParams.get('status') ?? ''
  const when = searchParams.get('when') ?? ''
  const page = Number(searchParams.get('page') || '1')

  const params = useMemo(
    () => ({
      ...(q ? { q } : {}),
      ...(status ? { status } : {}),
      ...(when ? { when } : {}),
      page,
      limit: 12,
    }),
    [q, status, when, page],
  )

  const { data, isLoading, isError } = useEventsList(params)

  function patchParams(patch) {
    const next = new URLSearchParams(searchParams)
    for (const [key, val] of Object.entries(patch)) {
      if (val === '' || val === undefined || val === null) next.delete(key)
      else next.set(key, String(val))
    }
    if (!('page' in patch) && ('q' in patch || 'status' in patch || 'when' in patch)) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  const items = data?.items ?? []
  const pagination = data?.pagination

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Events</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search, filter, and open any event to continue setup.
          </p>
        </div>
        <Link to="/events/new">
          <Button>
            <Plus className="size-4" />
            Create event
          </Button>
        </Link>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search by name…"
            value={qRaw}
            onChange={(e) => patchParams({ q: e.target.value })}
          />
        </div>
        <Select
          value={status}
          onChange={(e) => patchParams({ status: e.target.value })}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value || 'all'} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Select value={when} onChange={(e) => patchParams({ when: e.target.value })}>
          <option value="">All dates</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </Select>
      </div>
      <div className="mt-6">
        {isLoading ? <ListSkeleton /> : null}
        {isError ? (
          <p className="text-sm text-red-600">Could not load events.</p>
        ) : null}
        {!isLoading && !isError && items.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="size-6" />}
            title="No events yet"
            description="Create your first event to set up landing pages, tickets, and registrations."
            action={
              <Link to="/events/new">
                <Button>Create event</Button>
              </Link>
            }
          />
        ) : null}
        {!isLoading && !isError && items.length > 0 ? (
          <>
            <ul className="space-y-3">
              {items.map((event) => (
                <li
                  key={event.id}
                  className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
                >
                  <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-20 sm:w-32">
                    {event.banner_url ? (
                      <img
                        src={event.banner_url}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-slate-400">
                        <CalendarDays className="size-8" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/events/${event.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-700"
                      >
                        {event.name}
                      </Link>
                      <EventStatusBadge
                        status={event.status}
                        registrationsClosed={event.registrations_closed}
                      />
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {event.start_date
                        ? formatDate(event.start_date)
                        : 'Dates not set'}
                      {event.mode ? ` · ${event.mode}` : ''}
                      {event.category ? ` · ${event.category}` : ''}
                    </p>
                    <nav className="mt-3 flex flex-wrap gap-2">
                      <Link to={`/events/${event.id}`}>
                        <Button variant="secondary" size="sm">
                          Manage
                        </Button>
                      </Link>
                      {event.status === 'published' ||
                      event.status === 'closed' ? (
                        <a
                          href={`/event/${event.slug}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="size-4" />
                            Public page
                          </Button>
                        </a>
                      ) : null}
                    </nav>
                  </div>
                </li>
              ))}
            </ul>
            <Pagination
              className="mt-6"
              page={pagination?.page ?? page}
              totalPages={pagination?.totalPages ?? 1}
              onPageChange={(p) => patchParams({ page: p })}
            />
          </>
        ) : null}
      </div>
    </div>
  )
}
