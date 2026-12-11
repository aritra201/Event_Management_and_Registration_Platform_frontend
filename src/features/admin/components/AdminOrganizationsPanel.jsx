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
import { ORG_STATUS } from '@/constants/api'
import {
  useAdminOrganizations,
  useUpdateOrganizationStatus,
} from '@/features/admin/hooks'
import { useDebounce } from '@/hooks/useDebounce'
import { formatDateTime } from '@/lib/format'
import { getApiMessage } from '@/lib/errors'
import { cn } from '@/lib/cn'

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: ORG_STATUS.ACTIVE, label: 'Active' },
  { value: ORG_STATUS.INACTIVE, label: 'Inactive' },
]

function OrgStatusBadge({ status }) {
  const active = status === ORG_STATUS.ACTIVE
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
        active ? 'bg-emerald-900/50 text-emerald-200' : 'bg-slate-700 text-slate-300',
      )}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

export function AdminOrganizationsPanel() {
  const [searchParams, setSearchParams] = useSearchParams()
  const qRaw = searchParams.get('q') ?? ''
  const q = useDebounce(qRaw, 400)
  const status = searchParams.get('status') ?? ''
  const page = Number(searchParams.get('page') || '1')

  const queryParams = useMemo(
    () => ({
      ...(q ? { q } : {}),
      ...(status ? { status } : {}),
      page,
      limit: 20,
    }),
    [q, status, page],
  )

  const { data, isLoading, isError } = useAdminOrganizations(queryParams)
  const statusMutation = useUpdateOrganizationStatus()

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

  async function toggleStatus(org) {
    const next =
      org.status === ORG_STATUS.ACTIVE ? ORG_STATUS.INACTIVE : ORG_STATUS.ACTIVE
    const verb = next === ORG_STATUS.INACTIVE ? 'Deactivate' : 'Activate'
    if (
      !window.confirm(
        `${verb} organization "${org.name}"? ${
          next === ORG_STATUS.INACTIVE
            ? 'The organizer will not be able to sign in.'
            : 'The organizer can sign in again.'
        }`,
      )
    ) {
      return
    }
    try {
      await statusMutation.mutateAsync({ orgId: org.id, status: next })
      toast.success(`Organization ${next === ORG_STATUS.ACTIVE ? 'activated' : 'deactivated'}`)
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  if (isLoading && !data) return <PageSpinner label="Loading organizations…" />
  if (isError) {
    return (
      <p className="text-sm text-red-300">Could not load organizations.</p>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Label className="text-slate-400" htmlFor="admin-org-q">
            Search
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input
              id="admin-org-q"
              className="border-slate-600 bg-slate-900 pl-9 text-slate-100"
              placeholder="Organization name…"
              value={qRaw}
              onChange={(e) => patchParams({ q: e.target.value, page: 1 })}
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <Label className="text-slate-400" htmlFor="admin-org-status">
            Status
          </Label>
          <Select
            id="admin-org-status"
            className="border-slate-600 bg-slate-900 text-slate-100"
            value={status}
            onChange={(e) => patchParams({ status: e.target.value, page: 1 })}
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
          title="No organizations"
          description={
            q || status
              ? 'Try changing your search or filters.'
              : 'Organizations will appear here when organizers register.'
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-700">
            <table className="w-full min-w-[640px] text-left text-sm text-slate-200">
              <thead className="border-b border-slate-700 bg-slate-800/80 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Organization</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/80">
                {items.map((org) => (
                  <tr key={org.id} className="bg-slate-900/40">
                    <td className="px-4 py-3 font-medium">{org.name}</td>
                    <td className="px-4 py-3 text-slate-400">{org.user?.email ?? '—'}</td>
                    <td className="px-4 py-3">
                      <OrgStatusBadge status={org.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {org.created_at ? formatDateTime(org.created_at) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant={org.status === ORG_STATUS.ACTIVE ? 'danger' : 'secondary'}
                        loading={
                          statusMutation.isPending &&
                          statusMutation.variables?.orgId === org.id
                        }
                        onClick={() => toggleStatus(org)}
                      >
                        {org.status === ORG_STATUS.ACTIVE ? 'Deactivate' : 'Activate'}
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
              onPageChange={(p) => patchParams({ page: p })}
            />
          ) : null}
        </>
      )}
    </section>
  )
}