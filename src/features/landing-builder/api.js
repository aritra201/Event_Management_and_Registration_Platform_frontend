import { api } from '@/lib/api'

export async function fetchLandingPage(eventId) {
  const res = await api.get(`/events/${eventId}/landing-page`)
  return res.data.data
}

export async function updateLandingPage(eventId, body) {
  const res = await api.put(`/events/${eventId}/landing-page`, body)
  return res.data.data
}

export async function addLandingSection(eventId, body) {
  const res = await api.post(`/events/${eventId}/landing-page/sections`, body)
  return res.data.data
}

export async function updateLandingSection(eventId, sectionId, body) {
  const res = await api.put(
    `/events/${eventId}/landing-page/sections/${sectionId}`,
    body,
  )
  return res.data.data
}

export async function deleteLandingSection(eventId, sectionId) {
  const res = await api.delete(
    `/events/${eventId}/landing-page/sections/${sectionId}`,
  )
  return res.data.data
}

export async function reorderLandingSections(eventId, orderedIds) {
  const res = await api.put(
    `/events/${eventId}/landing-page/sections/reorder`,
    { orderedIds },
  )
  return res.data.data
}