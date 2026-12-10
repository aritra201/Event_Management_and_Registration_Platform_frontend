import { api } from '@/lib/api'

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

/**
 * @param {string} registrationCode
 * @param {'pdf' | 'png'} format
 */
export async function downloadRegistrationTicket(registrationCode, format) {
  const { downloadBlob } = await import('@/lib/download')
  const ext = format === 'png' ? 'png' : 'pdf'
  await downloadBlob(
    `/public/registrations/${registrationCode}/ticket`,
    { format },
    `ticket-${registrationCode}.${ext}`,
  )
}