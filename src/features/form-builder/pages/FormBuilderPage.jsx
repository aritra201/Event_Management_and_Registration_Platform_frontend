import { ChevronDown, ChevronUp, Lock, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { toast } from 'sonner'

import { PageSpinner } from '@/components/PageSpinner'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/EmptyState'
import { EventWizardSteps } from '@/features/events/components/EventWizardSteps'
import { FieldEditorModal } from '@/features/form-builder/components/FieldEditorModal'
import { RegistrationFormPreview } from '@/features/form-builder/components/RegistrationFormPreview'
import {
  useFormFieldMutations,
  useFormFieldPresets,
  useFormFields,
} from '@/features/form-builder/hooks'
import { getApiMessage } from '@/lib/errors'

export function FormBuilderPage() {
  const { event } = useOutletContext()
  const eventId = event.id

  const { data: fields = [], isLoading } = useFormFields(eventId)
  const { data: presets = [] } = useFormFieldPresets()
  const mutations = useFormFieldMutations(eventId)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const existingKeys = useMemo(
    () => new Set(fields.map((f) => f.field_key)),
    [fields],
  )

  const sorted = useMemo(
    () => [...fields].sort((a, b) => a.position - b.position),
    [fields],
  )

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(field) {
    setEditing(field)
    setModalOpen(true)
  }

  async function moveField(index, direction) {
    const next = [...sorted]
    const swap = index + direction
    if (swap < 0 || swap >= next.length) return
    ;[next[index], next[swap]] = [next[swap], next[index]]
    try {
      await mutations.reorder.mutateAsync(next.map((f) => f.id))
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleDelete(field) {
    if (field.is_system) return
    if (!window.confirm(`Delete field "${field.label}"?`)) return
    try {
      await mutations.remove.mutateAsync(field.id)
      toast.success('Field removed')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handlePreset(preset) {
    if (existingKeys.has(preset.field_key)) {
      toast.error('This preset is already on the form')
      return
    }
    try {
      await mutations.create.mutateAsync({
        label: preset.label,
        type: preset.type,
        field_key: preset.field_key,
        placeholder: preset.placeholder,
        options: preset.options,
        validation: preset.validation,
        is_required: false,
      })
      toast.success(`${preset.label} added`)
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleModalSubmit(body) {
    try {
      if (editing) {
        await mutations.update.mutateAsync({ fieldId: editing.id, body })
        toast.success('Field updated')
      } else {
        await mutations.create.mutateAsync(body)
        toast.success('Field added')
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getApiMessage(err))
      throw err
    }
  }

  if (isLoading) return <PageSpinner />

  return (
    <div>
      <EventWizardSteps currentStep={4} />
      <p className="mb-6 text-sm text-slate-600">
        Build the registration form attendees will fill on the public page.
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        {presets.map((p) => (
          <Button
            key={p.field_key}
            type="button"
            size="sm"
            variant="secondary"
            disabled={existingKeys.has(p.field_key) || mutations.create.isPending}
            onClick={() => handlePreset(p)}
          >
            + {p.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Fields</h2>
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="size-4" />
              Add field
            </Button>
          </div>

          {sorted.length === 0 ? (
            <EmptyState
              title="No custom fields"
              description="System fields full_name and email are always included."
            />
          ) : (
            <ul className="space-y-2">
              {sorted.map((field, index) => (
                <li
                  key={field.id}
                  className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
                >
                  <div className="flex flex-col gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      disabled={index === 0 || mutations.reorder.isPending}
                      onClick={() => moveField(index, -1)}
                      aria-label="Move up"
                    >
                      <ChevronUp className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      disabled={
                        index === sorted.length - 1 || mutations.reorder.isPending
                      }
                      onClick={() => moveField(index, 1)}
                      aria-label="Move down"
                    >
                      <ChevronDown className="size-4" />
                    </Button>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">
                      {field.is_system ? (
                        <Lock className="mr-1 inline size-3.5 text-slate-400" />
                      ) : null}
                      {field.label}
                      {field.is_required ? (
                        <span className="text-red-500"> *</span>
                      ) : null}
                    </p>
                    <p className="text-xs text-slate-500">
                      {field.type} · <code>{field.field_key}</code>
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(field)}
                      aria-label="Edit"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    {!field.is_system ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(field)}
                        aria-label="Delete"
                      >
                        <Trash2 className="size-4 text-red-600" />
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-3 font-semibold text-slate-900">Live preview</h2>
          <RegistrationFormPreview fields={sorted} />
        </section>
      </div>

      <FieldEditorModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        field={editing}
        onSubmit={handleModalSubmit}
        loading={mutations.create.isPending || mutations.update.isPending}
      />
    </div>
  )
}