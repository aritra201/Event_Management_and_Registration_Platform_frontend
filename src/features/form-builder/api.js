import { api } from '@/lib/api'

export async function fetchFormFieldPresets() {
  const res = await api.get('/form-field-presets')
  return res.data.data
}

export async function fetchFormFields(eventId) {
  const res = await api.get(`/events/${eventId}/form-fields`)
  return res.data.data
}

export async function createFormField(eventId, body) {
  const res = await api.post(`/events/${eventId}/form-fields`, body)
  return res.data.data
}

export async function updateFormField(eventId, fieldId, body) {
  const res = await api.put(`/events/${eventId}/form-fields/${fieldId}`, body)
  return res.data.data
}

export async function deleteFormField(eventId, fieldId) {
  const res = await api.delete(`/events/${eventId}/form-fields/${fieldId}`)
  return res.data
}

export async function reorderFormFields(eventId, orderedIds) {
  const res = await api.put(`/events/${eventId}/form-fields/reorder`, {
    orderedIds,
  })
  return res.data
}