import { api } from '@/lib/api'

/**
 * @param {string} url
 * @param {Record<string, string | undefined>} [params]
 * @param {string} filename
 */
export async function downloadBlob(url, params, filename) {
  const res = await api.get(url, { params, responseType: 'blob' })
  const href = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  a.click()
  URL.revokeObjectURL(href)
}