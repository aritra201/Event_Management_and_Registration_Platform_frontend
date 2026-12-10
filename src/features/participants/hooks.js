import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  cancelRegistration,
  fetchRegistration,
  fetchRegistrations,
} from '@/features/participants/api'

export const participantKeys = {
  list: (eventId, params) => ['events', String(eventId), 'registrations', params],
  detail: (eventId, registrationId) => [
    'events',
    String(eventId),
    'registrations',
    'detail',
    String(registrationId),
  ],
}

/** @param {string | number} eventId @param {Record<string, unknown>} params */
export function useRegistrations(eventId, params) {
  return useQuery({
    queryKey: participantKeys.list(eventId, params),
    queryFn: () => fetchRegistrations(eventId, params),
    enabled: Boolean(eventId),
    placeholderData: (prev) => prev,
  })
}

export function useRegistration(eventId, registrationId, enabled = true) {
  return useQuery({
    queryKey: participantKeys.detail(eventId, registrationId),
    queryFn: () => fetchRegistration(eventId, registrationId),
    enabled: Boolean(eventId) && Boolean(registrationId) && enabled,
  })
}

export function useCancelRegistration(eventId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (registrationId) => cancelRegistration(eventId, registrationId),
    onSuccess: (_, registrationId) => {
      queryClient.invalidateQueries({
        queryKey: ['events', String(eventId), 'registrations'],
      })
      queryClient.invalidateQueries({
        queryKey: participantKeys.detail(eventId, registrationId),
      })
    },
  })
}