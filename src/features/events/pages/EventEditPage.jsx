import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ImageUploader } from '@/components/ImageUploader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { EventWizardSteps } from '@/features/events/components/EventWizardSteps'
import { useUpdateEvent } from '@/features/events/hooks'
import { eventDetailsSchema, MODE_OPTIONS } from '@/features/events/schemas'
import {
  buildUpdatePayload,
  eventToFormValues,
} from '@/features/events/utils/form'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function EventEditPage() {
  const navigate = useNavigate()
  const { event } = useOutletContext()
  const [searchParams] = useSearchParams()
  const step = searchParams.get('step') === '1' ? 1 : 2
  const updateEvent = useUpdateEvent(event.id)

  const form = useForm({
    resolver: zodResolver(eventDetailsSchema),
    defaultValues: eventToFormValues(event),
  })

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  const mode = watch('mode')

  useEffect(() => {
    reset(eventToFormValues(event))
  }, [event, reset])

  async function onSubmit(values) {
    try {
      await updateEvent.mutateAsync(buildUpdatePayload(values))
      toast.success('Event saved')
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      for (const [name, msg] of Object.entries(fieldErrors)) {
        setError(name, { message: msg })
      }
      if (!Object.keys(fieldErrors).length) {
        toast.error(getApiMessage(err))
      }
    }
  }

  return (
    <div>
      <p className="text-sm text-slate-600">
        Step {step} of 6 — {step === 1 ? 'basics' : 'details, schedule & media'}
      </p>
      <EventWizardSteps currentStep={step} />

      <form className="space-y-8" onSubmit={handleSubmit(onSubmit)} noValidate>
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Basics</h2>
          <div className="mt-4 space-y-4">
            <div>
              <Label htmlFor="name">Event name</Label>
              <Input id="name" error={errors.name?.message} {...register('name')} />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Input id="category" {...register('category')} />
            </div>
            <div>
              <Label htmlFor="mode">Mode</Label>
              <Controller
                control={control}
                name="mode"
                render={({ field }) => (
                  <Select id="mode" error={errors.mode?.message} {...field}>
                    <option value="">Not set</option>
                    {MODE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" rows={4} {...register('description')} />
            </div>
          </div>
        </section>

        {step === 2 ? (
          <>
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Schedule</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="start_date">Start date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    error={errors.start_date?.message}
                    {...register('start_date')}
                  />
                </div>
                <div>
                  <Label htmlFor="end_date">End date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    error={errors.end_date?.message}
                    {...register('end_date')}
                  />
                </div>
                <div>
                  <Label htmlFor="start_time">Start time</Label>
                  <Input
                    id="start_time"
                    type="time"
                    error={errors.start_time?.message}
                    {...register('start_time')}
                  />
                </div>
                <div>
                  <Label htmlFor="end_time">End time</Label>
                  <Input
                    id="end_time"
                    type="time"
                    error={errors.end_time?.message}
                    {...register('end_time')}
                  />
                </div>
              </div>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Location</h2>
              <div className="mt-4 space-y-4">
                {(mode === 'offline' || mode === 'hybrid') && (
                  <div>
                    <Label htmlFor="venue">Venue</Label>
                    <Input
                      id="venue"
                      error={errors.venue?.message}
                      {...register('venue')}
                    />
                  </div>
                )}
                {(mode === 'online' || mode === 'hybrid' || !mode) && (
                  <div>
                    <Label htmlFor="online_link">Online link</Label>
                    <Input
                      id="online_link"
                      type="url"
                      placeholder="https://"
                      error={errors.online_link?.message}
                      {...register('online_link')}
                    />
                  </div>
                )}
              </div>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Organizer & contacts</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <Label htmlFor="organizer_name">Organizer name</Label>
                  <Input id="organizer_name" {...register('organizer_name')} />
                </div>
                <div>
                  <Label htmlFor="contact_email">Contact email</Label>
                  <Input
                    id="contact_email"
                    type="email"
                    error={errors.contact_email?.message}
                    {...register('contact_email')}
                  />
                </div>
                <div>
                  <Label htmlFor="contact_phone">Contact phone</Label>
                  <Input id="contact_phone" {...register('contact_phone')} />
                </div>
              </div>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Media</h2>
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                <ImageUploader
                  label="Banner"
                  value={watch('banner_url') || null}
                  onChange={(url) =>
                    setValue('banner_url', url ?? '', { shouldDirty: true })
                  }
                  aspect="banner"
                />
                <ImageUploader
                  label="Event logo"
                  value={watch('logo_url') || null}
                  onChange={(url) =>
                    setValue('logo_url', url ?? '', { shouldDirty: true })
                  }
                  aspect="square"
                />
              </div>
              {event.status === 'draft' ? (
                <p className="mt-4 text-xs text-amber-800">
                  Draft events: changing the name updates the public URL slug until you
                  publish.
                </p>
              ) : null}
            </section>
          </>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={isSubmitting || updateEvent.isPending}>
            Save changes
          </Button>
          {step === 2 ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(`/events/${event.id}/landing`)}
            >
              Next: Landing page →
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(`/events/${event.id}/edit`)}
            >
              Continue to details →
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}