import { api } from '@/lib/api'

export async function fetchOrganizationMe() {
  const res = await api.get('/organization/me')
  return res.data.data
}

/** @param {{ name: string, country_code: string, phone: string, description?: string }} body */
export async function setupOrganizationRequest(body) {
  const res = await api.post('/organization/setup', body)
  return res.data.data
}

/** @param {Record<string, unknown>} body */
export async function updateOrganizationRequest(body) {
  const res = await api.put('/organization/me', body)
  return res.data.data
}