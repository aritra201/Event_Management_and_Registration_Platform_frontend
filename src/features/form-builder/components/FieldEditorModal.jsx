import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { CHOICE_FIELD_TYPES, FIELD_TYPES } from '@/constants/api'

const schema = z
  .object({
    label: z.string().min(1, 'Label is required').max(255),
    type: z.enum(FIELD_TYPES),
    placeholder: z.string().max(255).optional().or(z.literal('')),
    is_required: z.boolean(),
    optionsText: z.string().optional(),
    minLength: z.string().optional(),
    maxLength: z.string().optional(),
    min: z.string().optional(),
    max: z.string().optional(),
    with_country_code: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (CHOICE_FIELD_TYPES.includes(data.type)) {
      const opts = parseOptions(data.optionsText)
      if (opts.length < 1) {
        ctx.addIssue({
          code: 'custom',
          message: 'Add at least one option (one per line)',
          path: ['optionsText'],
        })
      }
    }
  })

function parseOptions(text) {
  if (!text) return []
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
  return [...new Set(lines)]
}

function fieldToDefaults(field) {
  if (!field) {
    return {
      label: '',
      type: 'text',
      placeholder: '',
      is_required: false,
      optionsText: '',
      minLength: '',
      maxLength: '',
      min: '',
      max: '',
      with_country_code: true,
    }
  }
  const v = field.validation || {}
  return {
    label: field.label ?? '',
    type: field.type ?? 'text',
    placeholder: field.placeholder ?? '',
    is_required: Boolean(field.is_required),
    optionsText: (field.options || []).join('\n'),
    minLength: v.minLength != null ? String(v.minLength) : '',
    maxLength: v.maxLength != null ? String(v.maxLength) : '',
    min: v.min != null ? String(v.min) : '',
    max: v.max != null ? String(v.max) : '',
    with_country_code: v.with_country_code !== false,
  }
}

function buildBody(values, isSystem) {
  const body = {
    label: values.label.trim(),
    placeholder: values.placeholder?.trim() || undefined,
    is_required: values.is_required,
  }
  if (!isSystem) {
    body.type = values.type
  }
  if (CHOICE_FIELD_TYPES.includes(values.type)) {
    body.options = parseOptions(values.optionsText)
  } else {
    body.options = null
  }
  const validation = {}
  if (values.minLength) validation.minLength = Number(values.minLength)
  if (values.maxLength) validation.maxLength = Number(values.maxLength)
  if (values.min) validation.min = Number(values.min)
  if (values.max) validation.max = Number(values.max)
  if (values.type === 'phone') {
    validation.with_country_code = values.with_country_code !== false
  }
  body.validation = Object.keys(validation).length ? validation : null
  return body
}

/**
 * @param {{
 *   open: boolean
 *   onClose: () => void
 *   field?: Record<string, unknown> | null
 *   onSubmit: (body: Record<string, unknown>) => Promise<void>
 *   loading?: boolean
 * }} props
 */
export function FieldEditorModal({ open, onClose, field, onSubmit, loading }) {
  const isEdit = Boolean(field)
  const isSystem = Boolean(field?.is_system)

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: fieldToDefaults(field),
  })

  const { register, control, handleSubmit, watch, reset, formState } = form
  const type = watch('type')
  const { errors } = formState

  useEffect(() => {
    if (open) reset(fieldToDefaults(field))
  }, [open, field, reset])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit field' : 'Add field'}
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit(async (values) => {
          await onSubmit(buildBody(values, isSystem))
        })}
        noValidate
      >
        <div>
          <Label htmlFor="label">Label</Label>
          <Input id="label" error={errors.label?.message} {...register('label')} />
        </div>

        <div>
          <Label htmlFor="type">Type</Label>
          <Controller
            control={control}
            name="type"
            render={({ field: f }) => (
              <Select id="type" disabled={isSystem} error={errors.type?.message} {...f}>
                {FIELD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            )}
          />
          {isSystem ? (
            <p className="mt-1 text-xs text-slate-500">System field type cannot change.</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="placeholder">Placeholder</Label>
          <Input id="placeholder" {...register('placeholder')} />
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" {...register('is_required')} />
          Required field
        </label>

        {CHOICE_FIELD_TYPES.includes(type) ? (
          <div>
            <Label htmlFor="optionsText">Options (one per line)</Label>
            <Textarea
              id="optionsText"
              rows={4}
              error={errors.optionsText?.message}
              {...register('optionsText')}
            />
          </div>
        ) : null}

        {type === 'text' || type === 'textarea' ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="minLength">Min length</Label>
              <Input id="minLength" type="number" {...register('minLength')} />
            </div>
            <div>
              <Label htmlFor="maxLength">Max length</Label>
              <Input id="maxLength" type="number" {...register('maxLength')} />
            </div>
          </div>
        ) : null}

        {type === 'number' ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="min">Min</Label>
              <Input id="min" type="number" {...register('min')} />
            </div>
            <div>
              <Label htmlFor="max">Max</Label>
              <Input id="max" type="number" {...register('max')} />
            </div>
          </div>
        ) : null}

        {type === 'phone' ? (
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" {...register('with_country_code')} />
            Include country code field
          </label>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEdit ? 'Save' : 'Add field'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}