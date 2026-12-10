import { useMutation, useQuery } from '@tanstack/react-query'

import {
  fetchPublicEvent,
  fetchRegistrationConfirmation,
  registerForPublicEvent,
} from '@/features/public-event/api'

export const publicEventKeys = {
  event: (slug) => ['public', 'event', slug],
  registration: (code) => ['public', 'registration', code],
}

export function usePublicEvent(slug) {
  return useQuery({
    queryKey: publicEventKeys.event(slug),
    queryFn: () => fetchPublicEvent(slug),
    enabled: Boolean(slug),
    retry: (count, err) => err?.response?.status !== 404 && count < 1,
  })
}

export function useRegistrationConfirmation(code) {
  return useQuery({
    queryKey: publicEventKeys.registration(code),
    queryFn: () => fetchRegistrationConfirmation(code),
    enabled: Boolean(code),
    retry: false,
  })
}

export function usePublicRegistration(slug) {
  return useMutation({
    mutationFn: (body) => registerForPublicEvent(slug, body),
  })
}