import { Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { EmptyState } from '@/components/EmptyState'
import { PageSpinner } from '@/components/PageSpinner'
import { Pagination } from '@/components/Pagination'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { REGISTRATION_STATUS } from '@/constants/api'
import { ParticipantDrawer } from '@/features/participants/components/ParticipantDrawer'
import { exportRegistrationsCsv } from '@/features/participants/api'
import { useRegistrations } from '@/features/participants/hooks'
import { useTicketCategories } from '@/features/tickets/hooks'
import { useDebounce } from '@/hooks/useDebounce'
import { formatDateTime } from '@/lib/format'
import { getApiMessage } from '@/lib/errors'
const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: REGISTRATION_STATUS.CONFIRMED, label: 'Confirmed' },
  { value: REGISTRATION_STATUS.CANCELLED, label: 'Cancelled' },
]

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest first' },
  { value: 'created_at', label: 'Oldest first' },
  { value: 'full_name', label: 'Name A–Z' },
  { value: '-full_name', label: 'Name Z–A' },
]

function phoneLine(row) {
  return [row.country_code, row.phone].filter(Boolean).join(' ') || '—'
}

export function ParticipantsPage() {
  const { event } = useOutletContext()
  const eventId = event.id
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState(null)
  const [exporting, setExporting] = useState(false)

  const qRaw = searchParams.get('q') ?? ''
  const q = useDebounce(qRaw, 400)
  const ticketCategoryId = searchParams.get('ticket_category_id') ?? ''
  const status = searchParams.get('status') ?? ''
  const from = searchParams.get('from') ?? ''
  const to = searchParams.get('to') ?? ''
  const sort = searchParams.get('sort') ?? '-created_at'
  const page = Number(searchParams.get('page') || '1')

  const queryParams = useMemo(
    () => ({
      ...(q ? { q } : {}),
      ...(ticketCategoryId ? { ticket_category_id: ticketCategoryId } : {}),
      ...(status ? { status } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
      sort,
      page,
      limit: 20,
    }),
    [q, ticketCategoryId, status, from, to, sort, page],
  )

  const { data, isLoading, isError } = useRegistrations(eventId, queryParams)
  const { data: categories = [] } = useTicketCategories(eventId)

  const items = data?.items ?? []
  const pagination = data?.pagination
  const hasFilters =
    Boolean(q || ticketCategoryId || status || from || to)

  function patchParams(patch) {
    const next = new URLSearchParams(searchParams)
    for (const [key, val] of Object.entries(patch)) {
      if (val === '' || val === undefined || val === null) next.delete(key)
      else next.set(key, String(val))
    }
    if (
      !('page' in patch) &&
      Object.keys(patch).some((k) => k !== 'page')
    ) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  function clearFilters() {
    setSearchParams({})
  }

  async function handleExport() {
    setExporting(true)
    try {
      const { page: _p, limit: _l, ...exportParams } = queryParams
      await exportRegistrationsCsv(
        eventId,
        exportParams,
        `${event.slug}-participants.csv`,
      )
      toast.success('CSV downloaded')
    } catch (err) {
      toast.error(getApiMessage(err, 'Export failed'))
    } finally {
      setExporting(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Participants</h2>
          <p className="text-sm text-slate-600">
            Search, export, and manage registrations for this event.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          loading={exporting}
          onClick={handleExport}
        >
          <Download className="size-4" />
          Export CSV
        </Button>
      </div>

      <div className="mb-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search name, email, phone…"
            value={qRaw}
            onChange={(e) => patchParams({ q: e.target.value })}
          />
        </div>
        <Select
          value={ticketCategoryId}
          onChange={(e) => patchParams({ ticket_category_id: e.target.value })}
        >
          <option value="">All tickets</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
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
        <Select value={sort} onChange={(e) => patchParams({ sort: e.target.value })}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-2 lg:col-span-2">
          <div>
            <Label className="sr-only">From</Label>
            <Input
              type="date"
              value={from}
              onChange={(e) => patchParams({ from: e.target.value })}
            />
          </div>
          <div>
            <Label className="sr-only">To</Label>
            <Input
              type="date"
              value={to}
              onChange={(e) => patchParams({ to: e.target.value })}
            />
          </div>
        </div>
      </div>

      {isLoading && !items.length ? (
        <PageSpinner />
      ) : isError ? (
        <p className="text-sm text-red-600">Could not load participants.</p>
      ) : items.length === 0 ? (
        <EmptyState
          title={hasFilters ? 'No results match your filters' : 'No participants yet'}
          description={
            hasFilters
              ? 'Try clearing filters or widening the date range.'
              : 'Registrations will appear here after attendees sign up on the public page.'
          }
          action={
            hasFilters ? (
              <Button type="button" variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Reg. ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((row) => (
                  <tr
                    key={row.id}
                    className="cursor-pointer hover:bg-slate-50"
                    onClick={() => setSelectedId(row.id)}
                  >
                    <td className="px-4 py-3 font-mono text-xs">{row.registration_code}</td>
                    <td className="px-4 py-3 font-medium">{row.full_name}</td>
                    <td className="px-4 py-3">{row.email}</td>
                    <td className="px-4 py-3">{phoneLine(row)}</td>
                    <td className="px-4 py-3">{row.ticket_category?.name ?? '—'}</td>
                    <td className="px-4 py-3">{formatDateTime(row.created_at)}</td>
                    <td className="px-4 py-3 capitalize">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {items.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm"
                  onClick={() => setSelectedId(row.id)}
                >
                  <p className="font-mono text-xs text-slate-500">{row.registration_code}</p>
                  <p className="mt-1 font-semibold text-slate-900">{row.full_name}</p>
                  <p className="text-sm text-slate-600">{row.email}</p>
                  <p className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                    <span>{row.ticket_category?.name}</span>
                    <span>·</span>
                    <span className="capitalize">{row.status}</span>
                  </p>
                </button>
              </li>
            ))}
          </ul>

          {pagination ? (
            <Pagination
              className="mt-6"
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(p) => patchParams({ page: p })}
            />
          ) : null}
        </>
      )}

      <ParticipantDrawer
        eventId={eventId}
        registrationId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  )
}