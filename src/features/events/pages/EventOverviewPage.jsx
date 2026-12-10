import { Copy, ExternalLink, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { EVENT_STATUS } from '@/constants/api'
import { EventWizardSteps } from '@/features/events/components/EventWizardSteps'
import {
  useDeleteEvent,
  usePublishEvent,
  useUnpublishEvent,
} from '@/features/events/hooks'
import {
  getPublishMissing,
  publishMissingLink,
} from '@/features/events/utils/publish'
import { formatDate, formatTime } from '@/lib/format'
import { getApiMessage } from '@/lib/errors'

export function EventOverviewPage() {
  const { event } = useOutletContext()
  const navigate = useNavigate()
  const deleteEvent = useDeleteEvent()
  const publish = usePublishEvent(event.id)
  const unpublish = useUnpublishEvent(event.id)
  const [deleting, setDeleting] = useState(false)
  const [missing, setMissing] = useState(null)

  const publicUrl = `${window.location.origin}/event/${event.slug}`
  const draftPreviewUrl = `/events/${event.id}/preview`

  const isLivePublic =
    event.status === EVENT_STATUS.PUBLISHED ||
    event.status === EVENT_STATUS.CLOSED

  const canPublish =
    event.status === EVENT_STATUS.DRAFT ||
    event.status === EVENT_STATUS.UNPUBLISHED

  const canUnpublish =
    event.status === EVENT_STATUS.PUBLISHED ||
    event.status === EVENT_STATUS.CLOSED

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

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Publish</h2>
        <p className="mt-1 text-sm text-slate-600">
          The shareable URL{' '}
          <span className="font-mono text-slate-800">/event/{event.slug}</span> only
          works after you publish. Drafts use organizer preview instead.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          {canPublish ? (
            <Button
              type="button"
              loading={publish.isPending}
              onClick={handlePublish}
            >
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
          {!isLivePublic ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                window.open(draftPreviewUrl, '_blank', 'noopener,noreferrer')
              }
            >
              <ExternalLink className="size-4" />
              Preview landing page
            </Button>
          ) : null}
        </div>

        {missing?.length ? (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-950">Before you can publish:</p>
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

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(`/events/${event.id}/edit`)}
          >
            Edit details
          </Button>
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