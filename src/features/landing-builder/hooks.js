import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { fetchEventPreview } from '@/features/events/api'
import {
  addLandingSection,
  deleteLandingSection,
  fetchLandingPage,
  reorderLandingSections,
  updateLandingPage,
  updateLandingSection,
} from '@/features/landing-builder/api'

export const landingKeys = {
  page: (eventId) => ['events', String(eventId), 'landing-page'],
  preview: (eventId) => ['events', String(eventId), 'preview'],
}

export function useLandingPage(eventId) {
  return useQuery({
    queryKey: landingKeys.page(eventId),
    queryFn: () => fetchLandingPage(eventId),
    enabled: Boolean(eventId),
  })
}

export function useEventPreview(eventId, enabled = true) {
  return useQuery({
    queryKey: landingKeys.preview(eventId),
    queryFn: () => fetchEventPreview(eventId),
    enabled: Boolean(eventId) && enabled,
  })
}

export function useLandingMutations(eventId) {
  const queryClient = useQueryClient()
  const pageKey = landingKeys.page(eventId)
  const previewKey = landingKeys.preview(eventId)

  function cachePage(data) {
    queryClient.setQueryData(pageKey, data)
    queryClient.invalidateQueries({ queryKey: previewKey })
  }

  return {
    updatePage: useMutation({
      mutationFn: (body) => updateLandingPage(eventId, body),
      onSuccess: cachePage,
    }),
    addSection: useMutation({
      mutationFn: (body) => addLandingSection(eventId, body),
      onSuccess: cachePage,
    }),
    updateSection: useMutation({
      mutationFn: ({ sectionId, body }) =>
        updateLandingSection(eventId, sectionId, body),
      onSuccess: cachePage,
    }),
    removeSection: useMutation({
      mutationFn: (sectionId) => deleteLandingSection(eventId, sectionId),
      onSuccess: cachePage,
    }),
    reorder: useMutation({
      mutationFn: (orderedIds) => reorderLandingSections(eventId, orderedIds),
      onSuccess: cachePage,
    }),
  }
}