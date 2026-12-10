import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createFormField,
  deleteFormField,
  fetchFormFieldPresets,
  fetchFormFields,
  reorderFormFields,
  updateFormField,
} from '@/features/form-builder/api'
import { eventKeys } from '@/features/events/hooks'

export const formFieldKeys = {
  list: (eventId) => ['events', String(eventId), 'form-fields'],
  presets: ['form-field-presets'],
}

export function useFormFields(eventId) {
  return useQuery({
    queryKey: formFieldKeys.list(eventId),
    queryFn: () => fetchFormFields(eventId),
    enabled: Boolean(eventId),
  })
}

export function useFormFieldPresets() {
  return useQuery({
    queryKey: formFieldKeys.presets,
    queryFn: fetchFormFieldPresets,
    staleTime: 60_000,
  })
}

export function useFormFieldMutations(eventId) {
  const queryClient = useQueryClient()
  const key = formFieldKeys.list(eventId)

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: key })
    queryClient.invalidateQueries({ queryKey: eventKeys.detail(eventId) })
  }

  return {
    create: useMutation({
      mutationFn: (body) => createFormField(eventId, body),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ fieldId, body }) => updateFormField(eventId, fieldId, body),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (fieldId) => deleteFormField(eventId, fieldId),
      onSuccess: invalidate,
    }),
    reorder: useMutation({
      mutationFn: (orderedIds) => reorderFormFields(eventId, orderedIds),
      onSuccess: invalidate,
    }),
  }
}