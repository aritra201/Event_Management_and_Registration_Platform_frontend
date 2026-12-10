import { ArrowLeft, ExternalLink } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'

import { PageSpinner } from '@/components/PageSpinner'
import { EVENT_STATUS } from '@/constants/api'
import { useFormFields } from '@/features/form-builder/hooks'
import { useEvent } from '@/features/events/hooks'
import {
  landingToPageForm,
  mergePreviewData,
} from '@/features/landing-builder/lib/mergePreviewData'
import { useEventPreview, useLandingPage } from '@/features/landing-builder/hooks'
import { LandingPageRenderer } from '@/features/landing-builder/renderer/LandingPageRenderer'
import { PublicRegistrationPanel } from '@/features/public-event/components/PublicRegistrationPanel'
import { getApiMessage } from '@/lib/errors'

/** Owner-only full-page preview (works before publish). */
export function OrganizerEventPreviewPage() {
  const { eventId } = useParams()

  const eventQuery = useEvent(eventId)
  const landingQuery = useLandingPage(eventId)
  const previewQuery = useEventPreview(eventId)
  const { data: formFields = [] } = useFormFields(eventId)

  const previewData = useMemo(() => {
    if (previewQuery.data) {
      return previewQuery.data
    }
    if (!eventQuery.data || !landingQuery.data) return null
    return mergePreviewData({
      previewPayload: null,
      event: eventQuery.data,
      landing: landingQuery.data,
      pageForm: landingToPageForm(landingQuery.data),
      formFields,
    })
  }, [
    previewQuery.data,
    eventQuery.data,
    landingQuery.data,
    formFields,
  ])

  const event = eventQuery.data
  const isLivePublic =
    event?.status === EVENT_STATUS.PUBLISHED ||
    event?.status === EVENT_STATUS.CLOSED
  const publicPath = event?.slug ? `/event/${event.slug}` : null

  const loading =
    eventQuery.isLoading ||
    landingQuery.isLoading ||
    (previewQuery.isLoading && !previewData)

  const fatalError =
    eventQuery.isError || landingQuery.isError || (!loading && !previewData)

  const errorMessage = getApiMessage(
    previewQuery.error ?? landingQuery.error ?? eventQuery.error,
    'Could not load event preview.',
  )

  function refetchAll() {
    eventQuery.refetch()
    landingQuery.refetch()
    previewQuery.refetch()
  }

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-slate-100">
        <PageSpinner label="Loading preview…" />
      </div>
    )
  }

  if (fatalError) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-slate-100 px-4 text-center">
        <p className="text-sm text-slate-600">{errorMessage}</p>
        <button
          type="button"
          className="text-sm font-medium text-indigo-600 hover:underline"
          onClick={refetchAll}
        >
          Try again
        </button>
        <Link
          to={`/events/${eventId}`}
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          Back to event
        </Link>
      </div>
    )
  }

  return (
    <main className="min-h-svh bg-slate-100 py-8 md:py-12">
      <div className="mx-auto mb-4 max-w-4xl px-4">
        <Link
          to={`/events/${eventId}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to event
        </Link>

        {isLivePublic && publicPath ? (
          <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-950">
            This event is <strong>published</strong>. Registration below is live — same
            as attendees see. Share{' '}
            <a
              href={publicPath}
              className="font-mono font-semibold underline"
              target="_blank"
              rel="noreferrer"
            >
              {publicPath}
            </a>
            <ExternalLink className="ml-1 inline size-3.5 align-text-bottom" />
          </p>
        ) : (
          <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
            <strong>Draft preview.</strong> The form below is read-only until you{' '}
            <Link
              to={`/events/${eventId}`}
              className="font-medium text-indigo-600 hover:underline"
            >
              publish the event
            </Link>
            . Then use <span className="font-mono">/event/{event?.slug}</span> for the
            public page.
          </p>
        )}

        {previewQuery.isError ? (
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Preview API failed ({getApiMessage(previewQuery.error)}). Showing saved
            landing page data.
          </p>
        ) : null}
      </div>
      <div className="mx-auto max-w-4xl px-4">
        <LandingPageRenderer
          data={previewData}
          mode={isLivePublic ? 'public' : 'preview'}
          className="shadow-none"
          previewNote={
            isLivePublic
              ? undefined
              : 'Sample registration form (read-only). Publish the event to accept real registrations on /event/your-slug.'
          }
          registrationContent={
            isLivePublic ? (
              <PublicRegistrationPanel
                payload={previewData}
                eventSlug={event.slug}
                onRefetch={refetchAll}
              />
            ) : undefined
          }
        />
      </div>
    </main>
  )
}