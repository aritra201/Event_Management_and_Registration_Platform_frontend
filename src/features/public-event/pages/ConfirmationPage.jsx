import { CheckCircle2, Copy } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { PageSpinner } from '@/components/PageSpinner'
import { Button } from '@/components/ui/Button'
import { downloadRegistrationTicket } from '@/features/public-event/api'
import { useRegistrationConfirmation } from '@/features/public-event/hooks'
import { formatDate, formatTime } from '@/lib/format'
import { getApiMessage } from '@/lib/errors'

export function ConfirmationPage() {
  const { slug, code } = useParams()
  const { data, isLoading, isError } = useRegistrationConfirmation(code)
  const [downloading, setDownloading] = useState(null)

  async function handleTicket(format) {
    if (!code) return
    setDownloading(format)
    try {
      await downloadRegistrationTicket(code, format)
      toast.success(`Ticket downloaded (${format.toUpperCase()})`)
    } catch (err) {
      toast.error(getApiMessage(err, 'Download failed'))
    } finally {
      setDownloading(null)
    }
  }

  async function copyCode() {
    if (!data?.registration_code) return
    try {
      await navigator.clipboard.writeText(data.registration_code)
      toast.success('Registration ID copied')
    } catch {
      toast.error('Could not copy')
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-slate-100">
        <PageSpinner label="Loading confirmation…" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-slate-100 px-4 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Registration not found</h1>
        <p className="text-sm text-slate-600">
          Check the link in your email or contact the organizer.
        </p>
        {slug ? (
          <Link
            to={`/event/${slug}`}
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            Back to event
          </Link>
        ) : null}
      </div>
    )
  }

  const event = data.event || {}
  const when = [
    event.start_date ? formatDate(event.start_date) : null,
    event.start_time ? formatTime(event.start_time) : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const location =
    event.mode === 'online' && event.online_link
      ? event.online_link
      : event.venue || null

  return (
    <main className="min-h-svh bg-slate-100 py-10 md:py-14">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 className="size-14 text-emerald-600" aria-hidden />
          <h1 className="mt-4 text-2xl font-semibold text-slate-900">
            You&apos;re registered!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            A confirmation email has been sent to{' '}
            <span className="font-medium text-slate-800">{data.email}</span> (delivery
            is not guaranteed).
          </p>
        </div>

        <dl className="mt-8 space-y-4 text-sm">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Registration ID
            </dt>
            <dd className="mt-1 flex items-center gap-2 font-mono text-base text-slate-900">
              {data.registration_code}
              <button
                type="button"
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                onClick={copyCode}
                aria-label="Copy registration ID"
              >
                <Copy className="size-4" />
              </button>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Name</dt>
            <dd className="mt-1 text-slate-900">{data.full_name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</dt>
            <dd className="mt-1 text-slate-900">{data.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Event</dt>
            <dd className="mt-1 text-slate-900">{event.name}</dd>
          </div>
          {when ? (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                When
              </dt>
              <dd className="mt-1 text-slate-900">{when}</dd>
            </div>
          ) : null}
          {location ? (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {event.mode === 'online' ? 'Link' : 'Venue'}
              </dt>
              <dd className="mt-1 break-all text-slate-900">{location}</dd>
            </div>
          ) : null}
          {data.ticket_category?.name ? (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Ticket
              </dt>
              <dd className="mt-1 text-slate-900">{data.ticket_category.name}</dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            loading={downloading === 'pdf'}
            onClick={() => handleTicket('pdf')}
          >
            Download PDF
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            loading={downloading === 'png'}
            onClick={() => handleTicket('png')}
          >
            Download PNG
          </Button>
        </div>

        <div className="mt-6 text-center">
          <Link
            to={`/event/${event.slug || slug}`}
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            Back to event
          </Link>
        </div>
      </div>
    </main>
  )
}