import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { DynamicRegistrationForm } from '@/features/public-event/components/DynamicRegistrationForm'
import { TicketCategoryPicker } from '@/features/public-event/components/TicketCategoryPicker'
import {
  buildAnswersPayload,
  buildRegistrationDefaults,
  buildRegistrationSchema,
  effectiveRegistrationState,
  registrationFormFields,
} from '@/features/public-event/lib/registrationSchema'
import { usePublicRegistration } from '@/features/public-event/hooks'
import { formatRegistrationScheduleAt } from '@/lib/format'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

/**
 * @param {{
 *   payload: Record<string, unknown>
 *   onRefetch: () => void
 *   eventSlug?: string
 * }} props
 */
export function PublicRegistrationPanel({ payload, onRefetch, eventSlug }) {
  const { slug: routeSlug } = useParams()
  const slug = eventSlug || routeSlug
  const navigate = useNavigate()
  const registerMutation = usePublicRegistration(slug)

  const fields = useMemo(
    () => registrationFormFields(payload.form_fields || []),
    [payload.form_fields],
  )
  const categories = payload.ticket_categories || []
  const state = effectiveRegistrationState(payload)
  const seatsRemaining = payload.seats_remaining

  const schema = useMemo(() => buildRegistrationSchema(fields), [fields])
  const defaultValues = useMemo(() => buildRegistrationDefaults(fields), [fields])

  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const ticketId = watch('ticket_category_id')

  useEffect(() => {
    reset(defaultValues)
  }, [slug, defaultValues, reset])

  const availableCategories = categories.filter(
    (c) => Number(c.remaining ?? 0) > 0,
  )

  useEffect(() => {
    if (availableCategories.length !== 1 || ticketId) return
    setValue('ticket_category_id', Number(availableCategories[0].id), {
      shouldValidate: true,
    })
  }, [availableCategories, ticketId, setValue])

  useEffect(() => {
    const first = Object.keys(errors)[0]
    if (!first) return
    document.getElementById(`field-${first}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [errors])

  async function onSubmit(values) {
    try {
      const data = await registerMutation.mutateAsync({
        ticket_category_id: values.ticket_category_id,
        answers: buildAnswersPayload(values, fields),
      })
      navigate(`/event/${slug}/confirmation/${data.registration_code}`, {
        state: data,
      })
    } catch (err) {
      const status = err?.response?.status
      if (status === 422) {
        const fieldErrors = getFieldErrors(err)
        for (const [name, message] of Object.entries(fieldErrors)) {
          setError(name, { message })
        }
        toast.error(getApiMessage(err, 'Please fix the highlighted fields'))
        return
      }
      toast.error(getApiMessage(err))
      if (status === 409 || status === 400) {
        onRefetch()
      }
    }
  }

  if (state === 'cancelled') {
    return (
      <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
        This event has been cancelled.
      </div>
    )
  }

  if (state !== 'open') {
    return <RegistrationClosedMessage state={state} event={payload.event} />
  }

  if (categories.length === 0) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        Registration is not open yet — no ticket categories are available.
      </p>
    )
  }

  if (availableCategories.length === 0) {
    return (
      <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
        All tickets are sold out.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {seatsRemaining != null ? (
        <p className="text-sm font-medium text-slate-700">
          {seatsRemaining > 0
            ? `${seatsRemaining} seat${seatsRemaining === 1 ? '' : 's'} remaining`
            : 'No seats remaining'}
        </p>
      ) : null}

      <div id="field-ticket_category_id">
        <TicketCategoryPicker
        name="ticket_category_id"
        categories={categories}
        value={ticketId}
        onChange={(id) =>
          setValue('ticket_category_id', id, { shouldValidate: true })
        }
        error={errors.ticket_category_id?.message}
        />
      </div>

      <DynamicRegistrationForm
        fields={fields}
        register={register}
        control={control}
        errors={errors}
      />

      <div className="sticky bottom-4 z-10 pt-2">
        <Button
          type="submit"
          size="lg"
          className="w-full sm:w-auto"
          loading={isSubmitting || registerMutation.isPending}
        >
          Complete registration
        </Button>
      </div>
    </form>
  )
}

function RegistrationClosedMessage({ state, event }) {
  const start = event?.registration_start_at
  let text = 'Registrations are closed.'
  if (state === 'not_started' && start) {
    const when = formatRegistrationScheduleAt(start)
    text = when
      ? `Registration opens on ${when}.`
      : 'Registration has not opened yet.'
  } else if (state === 'closed_date') {
    text = 'Registration has ended.'
  } else if (state === 'closed_manual') {
    text = 'Registrations are closed.'
  } else if (state === 'sold_out') {
    text = 'This event is sold out.'
  }
  return (
    <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
      {text}
    </p>
  )
}