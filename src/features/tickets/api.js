import { api } from '@/lib/api'

export async function fetchTicketCategories(eventId) {
  const res = await api.get(`/events/${eventId}/ticket-categories`)
  return res.data.data
}

export async function createTicketCategory(eventId, body) {
  const res = await api.post(`/events/${eventId}/ticket-categories`, body)
  return res.data.data
}

export async function updateTicketCategory(eventId, categoryId, body) {
  const res = await api.put(
    `/events/${eventId}/ticket-categories/${categoryId}`,
    body,
  )
  return res.data.data
}

export async function deleteTicketCategory(eventId, categoryId) {
  const res = await api.delete(
    `/events/${eventId}/ticket-categories/${categoryId}`,
  )
  return res.data
}