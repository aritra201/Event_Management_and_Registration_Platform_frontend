import { api } from '@/lib/api'

/** @param {Record<string, string | number | undefined>} params */
export async function fetchEvents(params = {}) {
  const res = await api.get('/events', { params })
  return {
    items: res.data.data,
    pagination: res.data.meta?.pagination,
  }
}

/** @param {Record<string, unknown>} body */
export async function createEvent(body) {
  const res = await api.post('/events', body)
  return res.data.data
}

export async function fetchEventById(eventId) {
  const res = await api.get(`/events/${eventId}`)
  return res.data.data
}

/** @param {number | string} eventId @param {Record<string, unknown>} body */
export async function updateEvent(eventId, body) {
  const res = await api.put(`/events/${eventId}`, body)
  return res.data.data
}

export async function deleteEvent(eventId) {
  const res = await api.delete(`/events/${eventId}`)
  return res.data
}

export async function fetchEventStats(eventId) {
  const res = await api.get(`/events/${eventId}/stats`)
  return res.data.data
}

/** Owner preview — same shape as public event page. */
export async function fetchEventPreview(eventId) {
  const res = await api.get(`/events/${eventId}/preview`)
  return res.data.data
}

export async function publishEvent(eventId) {
  const res = await api.patch(`/events/${eventId}/publish`)
  return res.data.data
}

export async function unpublishEvent(eventId) {
  const res = await api.patch(`/events/${eventId}/unpublish`)
  return res.data.data
}

export async function closeRegistrations(eventId) {
  const res = await api.patch(`/events/${eventId}/close-registrations`)
  return res.data.data
}

export async function reopenRegistrations(eventId) {
  const res = await api.patch(`/events/${eventId}/reopen-registrations`)
  return res.data.data
}

export async function cancelEvent(eventId) {
  const res = await api.patch(`/events/${eventId}/cancel`)
  return res.data.data
}