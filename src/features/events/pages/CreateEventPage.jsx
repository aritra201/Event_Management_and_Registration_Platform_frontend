import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { EventWizardSteps } from '@/features/events/components/EventWizardSteps'
import { useCreateEvent } from '@/features/events/hooks'
import { createEventSchema, MODE_OPTIONS } from '@/features/events/schemas'
import { buildCreatePayload } from '@/features/events/utils/form'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

const defaults = {
  name: '',
  description: '',
  category: '',
  mode: '',
}

export function CreateEventPage() {
  const navigate = useNavigate()
  const createEvent = useCreateEvent()

  const form = useForm({
    resolver: zodResolver(createEventSchema),
    defaultValues: defaults,
  })

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form

  async function onSubmit(values) {
    try {
      const event = await createEvent.mutateAsync(buildCreatePayload(values))
      toast.success('Event created — add dates and media next')
      navigate(`/events/${event.id}/edit`, { replace: true })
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
    <div className="mx-auto max-w-2xl">
      <Link to="/events" className="text-sm text-indigo-600 hover:text-indigo-700">
        ← Back to events
      </Link>
      <h1 className="mt-4 text-2xl font-semibold text-slate-900">Create event</h1>
      <p className="mt-1 text-sm text-slate-600">Step 1 of 6 — basics</p>

      <EventWizardSteps currentStep={1} />

      <form
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div>
          <Label htmlFor="name">Event name</Label>
          <Input
            id="name"
            placeholder="e.g. Annual Tech Summit 2026"
            error={errors.name?.message}
            {...register('name')}
          />
        </div>
        <div>
          <Label htmlFor="category">Category (optional)</Label>
          <Input id="category" {...register('category')} />
        </div>
        <div>
          <Label htmlFor="mode">Mode (optional)</Label>
          <Controller
            control={control}
            name="mode"
            render={({ field }) => (
              <Select id="mode" error={errors.mode?.message} {...field}>
                <option value="">Select later</option>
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
          <Label htmlFor="description">Short description (optional)</Label>
          <Textarea id="description" rows={4} {...register('description')} />
        </div>
        <Button type="submit" loading={isSubmitting || createEvent.isPending}>
          Continue to details
        </Button>
      </form>
    </div>
  )
}