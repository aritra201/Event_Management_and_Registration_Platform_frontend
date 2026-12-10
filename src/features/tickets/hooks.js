import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { eventKeys } from '@/features/events/hooks'
import {
  createTicketCategory,
  deleteTicketCategory,
  fetchTicketCategories,
  updateTicketCategory,
} from '@/features/tickets/api'

export const ticketKeys = {
  list: (eventId) => ['events', String(eventId), 'ticket-categories'],
}

export function useTicketCategories(eventId) {
  return useQuery({
    queryKey: ticketKeys.list(eventId),
    queryFn: () => fetchTicketCategories(eventId),
    enabled: Boolean(eventId),
  })
}

export function useTicketCategoryMutations(eventId) {
  const queryClient = useQueryClient()
  const key = ticketKeys.list(eventId)

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: key })
    queryClient.invalidateQueries({ queryKey: eventKeys.detail(eventId) })
  }

  return {
    create: useMutation({
      mutationFn: (body) => createTicketCategory(eventId, body),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ categoryId, body }) =>
        updateTicketCategory(eventId, categoryId, body),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (categoryId) => deleteTicketCategory(eventId, categoryId),
      onSuccess: invalidate,
    }),
  }
}