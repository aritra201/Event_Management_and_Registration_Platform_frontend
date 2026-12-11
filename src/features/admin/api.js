import { api } from '@/lib/api'

export async function fetchAdminStats() {
  const res = await api.get('/admin/stats')
  return res.data.data
}

/**
 * @param {Record<string, string | number | undefined>} params
 */
export async function fetchAdminOrganizations(params = {}) {
  const res = await api.get('/admin/organizations', { params })
  return {
    items: res.data.data,
    pagination: res.data.meta?.pagination,
  }
}

/**
 * @param {number} orgId
 * @param {'active' | 'inactive'} status
 */
export async function patchOrganizationStatus(orgId, status) {
  const res = await api.patch(`/admin/organizations/${orgId}/status`, { status })
  return res.data.data
}

/**
 * @param {Record<string, string | number | undefined>} params
 */
export async function fetchAdminEvents(params = {}) {
  const res = await api.get('/admin/events', { params })
  return {
    items: res.data.data,
    pagination: res.data.meta?.pagination,
  }
}

/** @param {number} eventId */
export async function takeDownAdminEvent(eventId) {
  const res = await api.patch(`/admin/events/${eventId}/take-down`)
  return res.data.data
}