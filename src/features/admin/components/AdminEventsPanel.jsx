import { Search } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { EmptyState } from '@/components/EmptyState'
import { PageSpinner } from '@/components/PageSpinner'
import { Pagination } from '@/components/Pagination'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { EVENT_STATUS } from '@/constants/api'
import { useAdminEvents, useTakeDownAdminEvent } from '@/features/admin/hooks'
import { EventStatusBadge } from '@/features/events/components/EventStatusBadge'
import { useDebounce } from '@/hooks/useDebounce'
import { formatDate } from '@/lib/format'
import { getApiMessage } from '@/lib/errors'

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: EVENT_STATUS.DRAFT, label: 'Draft' },
  { value: EVENT_STATUS.PUBLISHED, label: 'Published' },
  { value: EVENT_STATUS.UNPUBLISHED, label: 'Unpublished' },
  { value: EVENT_STATUS.CLOSED, label: 'Closed' },
  { value: EVENT_STATUS.CANCELLED, label: 'Cancelled' },
  { value: EVENT_STATUS.TAKEN_DOWN, label: 'Taken down' },
]

export function AdminEventsPanel() {
  const [searchParams, setSearchParams] = useSearchParams()
  const qRaw = searchParams.get('eq') ?? ''
  const q = useDebounce(qRaw, 400)
  const status = searchParams.get('estatus') ?? ''
  const page = Number(searchParams.get('epage') || '1')

  const queryParams = useMemo(
    () => ({
      ...(q ? { q } : {}),
      ...(status ? { status } : {}),
      page,
      limit: 20,
    }),
    [q, status, page],
  )

  const { data, isLoading, isError } = useAdminEvents(queryParams)
  const takeDownMutation = useTakeDownAdminEvent()

  const items = data?.items ?? []
  const pagination = data?.pagination

  function patchParams(patch) {
    const next = new URLSearchParams(searchParams)
    for (const [key, val] of Object.entries(patch)) {
      if (val === '' || val === undefined || val === null) next.delete(key)
      else next.set(key, String(val))
    }
    setSearchParams(next, { replace: true })
  }

  async function takeDown(event) {
    if (
      !window.confirm(
        `Take down "${event.name}"? The public page will show as unavailable.`,
      )
    ) {
      return
    }
    try {
      await takeDownMutation.mutateAsync(event.id)
      toast.success('Event taken down')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  if (isLoading && !data) return <PageSpinner label="Loading events…" />
  if (isError) {
    return <p className="text-sm text-red-300">Could not load events.</p>
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Label className="text-slate-400" htmlFor="admin-ev-q">
            Search
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input
              id="admin-ev-q"
              className="border-slate-600 bg-slate-900 pl-9 text-slate-100"
              placeholder="Event name…"
              value={qRaw}
              onChange={(e) => patchParams({ eq: e.target.value, epage: 1 })}
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <Label className="text-slate-400" htmlFor="admin-ev-status">
            Status
          </Label>
          <Select
            id="admin-ev-status"
            className="border-slate-600 bg-slate-900 text-slate-100"
            value={status}
            onChange={(e) => patchParams({ estatus: e.target.value, epage: 1 })}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value || 'all'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          variant="dark"
          title="No events"
          description={
            q || status ? 'Try changing your search or filters.' : 'No events on the platform yet.'
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-700">
            <table className="w-full min-w-[720px] text-left text-sm text-slate-200">
              <thead className="border-b border-slate-700 bg-slate-800/80 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Organization</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Dates</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/80">
                {items.map((ev) => (
                  <tr key={ev.id} className="bg-slate-900/40">
                    <td className="px-4 py-3 font-medium">{ev.name}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {ev.organization?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <EventStatusBadge status={ev.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {ev.start_date ? formatDate(ev.start_date) : '—'}
                      {ev.end_date && ev.end_date !== ev.start_date
                        ? ` – ${formatDate(ev.end_date)}`
                        : ''}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        disabled={ev.status === EVENT_STATUS.TAKEN_DOWN}
                        loading={
                          takeDownMutation.isPending &&
                          takeDownMutation.variables === ev.id
                        }
                        onClick={() => takeDown(ev)}
                      >
                        Take down
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && pagination.totalPages > 1 ? (
            <Pagination
              variant="dark"
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(p) => patchParams({ epage: p })}
            />
          ) : null}
        </>
      )}
    </section>
  )
}