import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'

const schema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional().or(z.literal('')),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
  is_active: z.boolean(),
})

/**
 * @param {{
 *   open: boolean
 *   onClose: () => void
 *   category?: Record<string, unknown> | null
 *   minQuantity?: number
 *   onSubmit: (body: Record<string, unknown>) => Promise<void>
 *   loading?: boolean
 * }} props
 */
export function TicketCategoryModal({
  open,
  onClose,
  category,
  minQuantity = 1,
  onSubmit,
  loading,
}) {
  const isEdit = Boolean(category)

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      quantity: 1,
      is_active: true,
    },
  })

  const { register, handleSubmit, reset, formState } = form
  const { errors } = formState

  useEffect(() => {
    if (!open) return
    if (category) {
      reset({
        name: category.name ?? '',
        description: category.description ?? '',
        quantity: category.quantity ?? 1,
        is_active: category.is_active !== false,
      })
    } else {
      reset({
        name: '',
        description: '',
        quantity: 1,
        is_active: true,
      })
    }
  }, [open, category, reset])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit ticket category' : 'Add ticket category'}
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit(async (values) => {
          await onSubmit({
            name: values.name.trim(),
            description: values.description?.trim() || null,
            quantity: values.quantity,
            is_active: values.is_active,
          })
        })}
        noValidate
      >
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" error={errors.name?.message} {...register('name')} />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={2} {...register('description')} />
        </div>
        <div>
          <Label htmlFor="quantity">Quantity</Label>
          <Input
            id="quantity"
            type="number"
            min={minQuantity}
            error={errors.quantity?.message}
            {...register('quantity')}
          />
          {isEdit && minQuantity > 1 ? (
            <p className="mt-1 text-xs text-slate-500">
              Minimum {minQuantity} (current registrations).
            </p>
          ) : null}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('is_active')} />
          Active (available for registration)
        </label>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEdit ? 'Save' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}