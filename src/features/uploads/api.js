import { api } from '@/lib/api'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']

/**
 * @param {File} file
 * @param {string} [folder]
 */
export async function uploadImage(file, folder = 'events') {
  if (!ALLOWED.includes(file.type)) {
    throw new Error('Only PNG, JPEG, or WebP images are allowed')
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image must be 5 MB or smaller')
  }

  const form = new FormData()
  form.append('file', file)
  form.append('folder', folder)

  const res = await api.post('/uploads/image', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}