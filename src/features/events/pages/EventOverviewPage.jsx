import { Copy, ExternalLink, Trash2 } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { EVENT_STATUS } from '@/constants/api'
import { PageSpinner } from '@/components/PageSpinner'
import { EventWizardSteps } from '@/features/events/components/EventWizardSteps'
import {
  useCancelEvent,
  useCloseRegistrations,
  useDeleteEvent,
  usePublishEvent,
  useReopenRegistrations,
  useUnpublishEvent,
} from '@/features/events/hooks'
import {
  getPublishMissing,
  publishMissingLink,
} from '@/features/events/utils/publish'
import { formatDate, formatTime } from '@/lib/format'
import { getApiMessage } from '@/lib/errors'

const EventStatsPanel = lazy(() =>
  import('@/features/events/components/EventStatsPanel').then((m) => ({
    default: m.EventStatsPanel,
  })),
)

const QUICK_LINKS = [
  { label: 'Details', path: 'edit' },
  { label: 'Landing page', path: 'landing' },
  { label: 'Form', path: 'form' },
  { label: 'Tickets', path: 'tickets' },
  { label: 'Participants', path: 'participants' },
]

export function EventOverviewPage() {
  const { event } = useOutletContext()
  const navigate = useNavigate()
  const deleteEvent = useDeleteEvent()
  const publish = usePublishEvent(event.id)
  const unpublish = useUnpublishEvent(event.id)
  const closeReg = useCloseRegistrations(event.id)
  const reopenReg = useReopenRegistrations(event.id)
  const cancel = useCancelEvent(event.id)
  const [deleting, setDeleting] = useState(false)
  const [missing, setMissing] = useState(null)

  const base = `/events/${event.id}`
  const publicUrl = `${window.location.origin}/event/${event.slug}`
  const draftPreviewUrl = `${base}/preview`

  const isLivePublic =
    event.status === EVENT_STATUS.PUBLISHED ||
    event.status === EVENT_STATUS.CLOSED

  const isLocked =
    event.status === EVENT_STATUS.CANCELLED ||
    event.status === EVENT_STATUS.TAKEN_DOWN

  const canPublish =
    !isLocked &&
    (event.status === EVENT_STATUS.DRAFT ||
      event.status === EVENT_STATUS.UNPUBLISHED)

  const canUnpublish =
    !isLocked &&
    (event.status === EVENT_STATUS.PUBLISHED ||
      event.status === EVENT_STATUS.CLOSED)

  const canToggleRegistrations = event.status === EVENT_STATUS.PUBLISHED && !isLocked

  const canCancel =
    !isLocked && event.status !== EVENT_STATUS.CANCELLED

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl)
      toast.success('Public link copied')
    } catch {
      toast.error('Could not copy link')
    }
  }

  async function handlePublish() {
    setMissing(null)
    try {
      await publish.mutateAsync()
      toast.success('Event published — public link is live')
    } catch (err) {
      const list = getPublishMissing(err)
      if (list?.length) {
        setMissing(list)
        toast.error('Complete the checklist before publishing')
      } else {
        toast.error(getApiMessage(err))
      }
    }
  }

  async function handleUnpublish() {
    if (!window.confirm('Unpublish this event? The public URL will stop working.')) {
      return
    }
    try {
      await unpublish.mutateAsync()
      toast.success('Event unpublished')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleCloseRegistrations() {
    if (!window.confirm('Close registrations? The public form will stop accepting sign-ups.')) {
      return
    }
    try {
      await closeReg.mutateAsync()
      toast.success('Registrations closed')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleReopenRegistrations() {
    try {
      await reopenReg.mutateAsync()
      toast.success('Registrations reopened')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleCancelEvent() {
    if (
      !window.confirm(
        'Cancel this event? Attendees will see a cancelled notice on the public page.',
      )
    ) {
      return
    }
    try {
      await cancel.mutateAsync()
      toast.success('Event cancelled')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleDelete() {
    if (
      !window.confirm(
        `Delete "${event.name}"? This cannot be undone from the UI.`,
      )
    ) {
      return
    }
    setDeleting(true)
    try {
      await deleteEvent.mutateAsync(event.id)
      toast.success('Event deleted')
      navigate('/events', { replace: true })
    } catch (err) {
      toast.error(getApiMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-8">
      <EventWizardSteps currentStep={6} />

      {event.status === EVENT_STATUS.CANCELLED ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          This event is cancelled. Public registrations are no longer accepted.
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Registration stats</h2>
        <div className="mt-4">
          <Suspense fallback={<PageSpinner label="Loading stats…" />}>
            <EventStatsPanel eventId={event.id} />
          </Suspense>
        </div>
      </section>

      {!isLocked ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Actions</h2>
          <p className="mt-1 text-sm text-slate-600">
            Public URL:{' '}
            <span className="font-mono text-slate-800">/event/{event.slug}</span>
            {isLivePublic ? ' (live)' : ' (after publish)'}
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            {canPublish ? (
              <Button type="button" loading={publish.isPending} onClick={handlePublish}>
                Publish event
              </Button>
            ) : null}
            {canUnpublish ? (
              <Button
                type="button"
                variant="secondary"
                loading={unpublish.isPending}
                onClick={handleUnpublish}
              >
                Unpublish
              </Button>
            ) : null}
            {canToggleRegistrations && !event.registrations_closed ? (
              <Button
                type="button"
                variant="secondary"
                loading={closeReg.isPending}
                onClick={handleCloseRegistrations}
              >
                Close registrations
              </Button>
            ) : null}
            {canToggleRegistrations && event.registrations_closed ? (
              <Button
                type="button"
                variant="secondary"
                loading={reopenReg.isPending}
                onClick={handleReopenRegistrations}
              >
                Reopen registrations
              </Button>
            ) : null}
            {canCancel ? (
              <Button
                type="button"
                variant="secondary"
                loading={cancel.isPending}
                onClick={handleCancelEvent}
              >
                Cancel event
              </Button>
            ) : null}
            {!isLivePublic ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  window.open(draftPreviewUrl, '_blank', 'noopener,noreferrer')
                }
              >
                <ExternalLink className="size-4" />
                Preview landing
              </Button>
            ) : null}
          </div>

          {missing?.length ? (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-medium text-amber-950">
                Before you can publish:
              </p>
              <ul className="mt-2 list-inside list-disc text-sm text-amber-900">
                {missing.map((key) => {
                  const fix = publishMissingLink(key, event.id)
                  return (
                    <li key={key}>
                      {fix ? (
                        <Link to={fix.to} className="font-medium underline">
                          {fix.label}
                        </Link>
                      ) : (
                        key
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Manage event</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_LINKS.map(({ label, path }) => (
            <Link
              key={path}
              to={path === '' ? base : `${base}/${path}`}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              {label}
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Summary</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Slug</dt>
            <dd className="font-mono text-slate-900">{event.slug}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Form fields</dt>
            <dd>{event.form_field_count ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Schedule</dt>
            <dd>
              {event.start_date
                ? `${formatDate(event.start_date)}${
                    event.start_time ? ` · ${formatTime(event.start_time)}` : ''
                  }`
                : 'Not set'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Mode</dt>
            <dd className="capitalize">{event.mode ?? '—'}</dd>
          </div>
        </dl>

        {isLivePublic ? (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <p className="min-w-0 flex-1 truncate rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">
              {publicUrl}
            </p>
            <Button type="button" variant="secondary" size="sm" onClick={copyLink}>
              <Copy className="size-4" />
              Copy link
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => window.open(publicUrl, '_blank', 'noopener,noreferrer')}
            >
              <ExternalLink className="size-4" />
              Open
            </Button>
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            Public URL is disabled until publish. Use{' '}
            <Link to={draftPreviewUrl} className="font-medium text-indigo-600 hover:underline">
              preview
            </Link>{' '}
            to see the landing page while editing.
          </p>
        )}

        <div className="mt-6">
          <Button
            type="button"
            variant="danger"
            loading={deleting}
            onClick={handleDelete}
          >
            <Trash2 className="size-4" />
            Delete event
          </Button>
        </div>
      </section>
    </div>
  )
}