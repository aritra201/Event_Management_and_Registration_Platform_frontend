import { Link, useParams } from 'react-router-dom'

import { PageSpinner } from '@/components/PageSpinner'
import { PublicRegistrationPanel } from '@/features/public-event/components/PublicRegistrationPanel'
import { usePublicEvent } from '@/features/public-event/hooks'
import { LandingPageRenderer } from '@/features/landing-builder/renderer/LandingPageRenderer'

export function PublicEventPage() {
  const { slug } = useParams()
  const { data, isLoading, isError, refetch } = usePublicEvent(slug)

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-slate-100">
        <PageSpinner label="Loading event…" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-slate-100 px-4 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Event not available</h1>
        <p className="max-w-md text-sm text-slate-600">
          This link only works for <strong>published</strong> events. If you are the
          organizer, open the event overview and click <strong>Publish event</strong>,
          or use <strong>Preview landing page</strong> while it is still a draft.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/login" className="text-sm font-medium text-indigo-600 hover:underline">
            Organizer login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-svh bg-slate-100 py-8 md:py-12">
      <div className="mx-auto max-w-4xl px-4">
        <LandingPageRenderer
          data={data}
          mode="public"
          className="shadow-none"
          registrationContent={
            <PublicRegistrationPanel payload={data} onRefetch={() => refetch()} />
          }
        />
      </div>
    </main>
  )
}