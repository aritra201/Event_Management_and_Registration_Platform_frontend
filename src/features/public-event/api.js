import { api } from '@/lib/api'
import { downloadBlob } from '@/lib/download'

export async function fetchPublicEvent(slug) {
  const res = await api.get(`/public/events/${slug}`)
  return res.data.data
}

/**
 * @param {string} slug
 * @param {{ ticket_category_id: number; answers: Record<string, unknown> }} body
 */
export async function registerForPublicEvent(slug, body) {
  const res = await api.post(`/public/events/${slug}/register`, body)
  return res.data.data
}

export async function fetchRegistrationConfirmation(registrationCode) {
  const res = await api.get(`/public/registrations/${registrationCode}`)
  return res.data.data
}

// PNG ticket (QR only) for inline display — do not use as cross-origin img src.
export async function fetchRegistrationTicketPng(registrationCode) {
  const res = await api.get(`/public/registrations/${registrationCode}/ticket`, {
    params: { format: 'png' },
    responseType: 'blob',
  })
  return res.data
}

export async function downloadRegistrationTicket(registrationCode, format) {
  const ext = format === 'png' ? 'png' : 'pdf'
  await downloadBlob(
    `/public/registrations/${registrationCode}/ticket`,
    { format },
    `ticket-${registrationCode}.${ext}`,
  )
}