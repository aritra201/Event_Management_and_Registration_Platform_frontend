import { api } from '@/lib/api'
import { downloadBlob } from '@/lib/download'

/**
 * @param {string | number} eventId
 * @param {Record<string, string | number | undefined>} params
 */
export async function fetchRegistrations(eventId, params = {}) {
  const res = await api.get(`/events/${eventId}/registrations`, { params })
  return {
    items: res.data.data,
    pagination: res.data.meta?.pagination,
  }
}

export async function fetchRegistration(eventId, registrationId) {
  const res = await api.get(
    `/events/${eventId}/registrations/${registrationId}`,
  )
  return res.data.data
}

export async function cancelRegistration(eventId, registrationId) {
  const res = await api.patch(
    `/events/${eventId}/registrations/${registrationId}/cancel`,
  )
  return res.data.data
}

/**
 * @param {string | number} eventId
 * @param {Record<string, string | number | undefined>} params
 * @param {string} filename
 */
export async function exportRegistrationsCsv(eventId, params, filename) {
  await downloadBlob(`/events/${eventId}/registrations/export`, params, filename)
}