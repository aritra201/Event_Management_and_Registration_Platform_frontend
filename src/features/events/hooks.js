import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import {
  cancelEvent,
  closeRegistrations,
  createEvent,
  deleteEvent,
  fetchEventById,
  fetchEventStats,
  fetchEvents,
  publishEvent,
  reopenRegistrations,
  unpublishEvent,
  updateEvent,
} from '@/features/events/api'
import { getApiMessage } from '@/lib/errors'

export const eventKeys = {
  all: ['events'],
  lists: () => [...eventKeys.all, 'list'],
  list: (params) => [...eventKeys.lists(), params],
  details: () => [...eventKeys.all, 'detail'],
  detail: (id) => [...eventKeys.details(), String(id)],
  stats: (id) => [...eventKeys.details(), String(id), 'stats'],
}

export function useEventsList(params) {
  return useQuery({
    queryKey: eventKeys.list(params),
    queryFn: () => fetchEvents(params),
  })
}

export function useEvent(eventId, options = {}) {
  return useQuery({
    queryKey: eventKeys.detail(eventId),
    queryFn: () => fetchEventById(eventId),
    enabled: Boolean(eventId) && (options.enabled ?? true),
  })
}

export function useCreateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
    },
  })
}

export function useUpdateEvent(eventId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body) => updateEvent(eventId, body),
    onSuccess: (data) => {
      queryClient.setQueryData(eventKeys.detail(eventId), data)
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
    },
    onError: (err) => {
      toast.error(getApiMessage(err))
    },
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
    },
  })
}

export function usePublishEvent(eventId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => publishEvent(eventId),
    onSuccess: (data) => {
      queryClient.setQueryData(eventKeys.detail(eventId), data)
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
    },
  })
}

export function useUnpublishEvent(eventId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => unpublishEvent(eventId),
    onSuccess: (data) => {
      queryClient.setQueryData(eventKeys.detail(eventId), data)
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
    },
  })
}

export function useEventStats(eventId) {
  return useQuery({
    queryKey: eventKeys.stats(eventId),
    queryFn: () => fetchEventStats(eventId),
    enabled: Boolean(eventId),
  })
}

function useEventLifecycleMutation(eventId, mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      queryClient.setQueryData(eventKeys.detail(eventId), data)
      queryClient.invalidateQueries({ queryKey: eventKeys.stats(eventId) })
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
    },
  })
}

export function useCloseRegistrations(eventId) {
  return useEventLifecycleMutation(eventId, () => closeRegistrations(eventId))
}

export function useReopenRegistrations(eventId) {
  return useEventLifecycleMutation(eventId, () => reopenRegistrations(eventId))
}

export function useCancelEvent(eventId) {
  return useEventLifecycleMutation(eventId, () => cancelEvent(eventId))
}