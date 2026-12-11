import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  fetchAdminEvents,
  fetchAdminOrganizations,
  fetchAdminStats,
  patchOrganizationStatus,
  takeDownAdminEvent,
} from '@/features/admin/api'

export const adminKeys = {
  stats: ['admin', 'stats'],
  organizations: (params) => ['admin', 'organizations', params],
  events: (params) => ['admin', 'events', params],
}

export function useAdminStats() {
  return useQuery({
    queryKey: adminKeys.stats,
    queryFn: fetchAdminStats,
  })
}

/** @param {Record<string, unknown>} params */
export function useAdminOrganizations(params) {
  return useQuery({
    queryKey: adminKeys.organizations(params),
    queryFn: () => fetchAdminOrganizations(params),
    placeholderData: (prev) => prev,
  })
}

export function useUpdateOrganizationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ orgId, status }) => patchOrganizationStatus(orgId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'organizations'] })
      queryClient.invalidateQueries({ queryKey: adminKeys.stats })
    },
  })
}

/** @param {Record<string, unknown>} params */
export function useAdminEvents(params) {
  return useQuery({
    queryKey: adminKeys.events(params),
    queryFn: () => fetchAdminEvents(params),
    placeholderData: (prev) => prev,
  })
}

export function useTakeDownAdminEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: takeDownAdminEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] })
      queryClient.invalidateQueries({ queryKey: adminKeys.stats })
    },
  })
}