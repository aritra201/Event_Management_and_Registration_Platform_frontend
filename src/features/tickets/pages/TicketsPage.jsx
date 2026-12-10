import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { toast } from 'sonner'

import { PageSpinner } from '@/components/PageSpinner'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/EmptyState'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { EventWizardSteps } from '@/features/events/components/EventWizardSteps'
import { useUpdateEvent } from '@/features/events/hooks'
import { emptyToNull } from '@/lib/event-payload'
import { TicketCategoryModal } from '@/features/tickets/components/TicketCategoryModal'
import {
  useTicketCategories,
  useTicketCategoryMutations,
} from '@/features/tickets/hooks'
import { getApiMessage } from '@/lib/errors'

export function TicketsPage() {
  const { event } = useOutletContext()
  const eventId = event.id

  const { data: categories = [], isLoading } = useTicketCategories(eventId)
  const mutations = useTicketCategoryMutations(eventId)
  const updateEvent = useUpdateEvent(eventId)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const [regStart, setRegStart] = useState(event.registration_start_at ?? '')
  const [regEnd, setRegEnd] = useState(event.registration_end_at ?? '')
  const [maxReg, setMaxReg] = useState(
    event.max_registrations != null ? String(event.max_registrations) : '',
  )

  useEffect(() => {
    setRegStart(event.registration_start_at ?? '')
    setRegEnd(event.registration_end_at ?? '')
    setMaxReg(
      event.max_registrations != null ? String(event.max_registrations) : '',
    )
  }, [event])

  async function saveRegistrationWindow(e) {
    e.preventDefault()
    if (regStart && regEnd && regEnd < regStart) {
      toast.error('Registration end must be on or after start')
      return
    }
    try {
      await updateEvent.mutateAsync({
        registration_start_at: emptyToNull(regStart),
        registration_end_at: emptyToNull(regEnd),
        max_registrations: maxReg.trim() ? Number(maxReg) : null,
      })
      toast.success('Registration settings saved')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleModalSubmit(body) {
    try {
      if (editing) {
        await mutations.update.mutateAsync({
          categoryId: editing.id,
          body,
        })
        toast.success('Category updated')
      } else {
        await mutations.create.mutateAsync(body)
        toast.success('Category created')
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getApiMessage(err))
      throw err
    }
  }

  async function handleDelete(cat) {
    if (!window.confirm(`Delete "${cat.name}"?`)) return
    try {
      await mutations.remove.mutateAsync(cat.id)
      toast.success('Category deleted')
    } catch (err) {
      const msg = getApiMessage(err)
      toast.error(msg)
      if (msg.toLowerCase().includes('registration')) {
        toast.message('Tip: deactivate the category instead if it has signups.')
      }
    }
  }

  async function toggleActive(cat) {
    try {
      await mutations.update.mutateAsync({
        categoryId: cat.id,
        body: { is_active: !cat.is_active },
      })
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  if (isLoading) return <PageSpinner />

  return (
    <div className="space-y-10">
      <EventWizardSteps currentStep={5} />
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Ticket categories</h2>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            <Plus className="size-4" />
            Add category
          </Button>
        </div>

        {categories.length === 0 ? (
          <EmptyState
            title="No ticket categories"
            description="Add at least one active category with quantity before publishing."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Left</th>
                  <th className="px-4 py-3">Active</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id} className="border-b border-slate-100">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{cat.name}</p>
                      {cat.description ? (
                        <p className="text-xs text-slate-500">{cat.description}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">{cat.quantity}</td>
                    <td className="px-4 py-3">{cat.registered}</td>
                    <td className="px-4 py-3">{cat.remaining}</td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={cat.is_active}
                        onChange={() => toggleActive(cat)}
                        aria-label={`Active ${cat.name}`}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditing(cat)
                          setModalOpen(true)
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(cat)}
                      >
                        <Trash2 className="size-4 text-red-600" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <form
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={saveRegistrationWindow}
      >
        <h2 className="text-lg font-semibold text-slate-900">Registration window</h2>
        <p className="mt-1 text-sm text-slate-600">
          Seats available = the lower of total category seats and the event limit.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="registration_start_at">Opens on</Label>
            <Input
              id="registration_start_at"
              type="date"
              value={regStart}
              onChange={(e) => setRegStart(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="registration_end_at">Closes on</Label>
            <Input
              id="registration_end_at"
              type="date"
              value={regEnd}
              onChange={(e) => setRegEnd(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="max_registrations">Event cap (optional)</Label>
            <Input
              id="max_registrations"
              type="number"
              min={1}
              placeholder="Unlimited"
              value={maxReg}
              onChange={(e) => setMaxReg(e.target.value)}
            />
          </div>
        </div>
        <Button type="submit" className="mt-4" loading={updateEvent.isPending}>
          Save registration settings
        </Button>
      </form>

      <TicketCategoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        category={editing}
        minQuantity={editing?.registered ? editing.registered : 1}
        onSubmit={handleModalSubmit}
        loading={mutations.create.isPending || mutations.update.isPending}
      />
    </div>
  )
}