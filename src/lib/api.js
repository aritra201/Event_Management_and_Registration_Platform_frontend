import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL

export const api = axios.create({ baseURL: BASE_URL })

const tokens = () => ({
  access: localStorage.getItem('accessToken'),
  refresh: localStorage.getItem('refreshToken'),
})

api.interceptors.request.use((cfg) => {
  const { access } = tokens()
  if (access) cfg.headers.Authorization = `Bearer ${access}`
  return cfg
})

let refreshing = null

async function refreshAccessToken() {
  const { refresh } = tokens()
  if (!refresh) throw new Error('no refresh token')
  const res = await axios.post(`${BASE_URL}/auth/refresh-token`, {
    refreshToken: refresh,
  })
  const { accessToken, refreshToken } = res.data.data
  localStorage.setItem('accessToken', accessToken)
  localStorage.setItem('refreshToken', refreshToken)
  return accessToken
}

function clearSessionAndRedirect() {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('emrpUser')
  const loginPath = window.location.pathname.startsWith('/admin')
    ? '/admin/login'
    : '/login'
  window.location.href = loginPath
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    const status = error.response?.status
    const code = error.response?.data?.code

    if (status === 401 && code === 'TOKEN_EXPIRED' && !original._retry) {
      original._retry = true
      try {
        if (!refreshing) {
          refreshing = refreshAccessToken().finally(() => {
            refreshing = null
          })
        }
        const token = await refreshing
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      } catch {
        clearSessionAndRedirect()
      }
    } else if (
      status === 401 &&
      (code === 'TOKEN_REVOKED' || code === 'INVALID_TOKEN')
    ) {
      clearSessionAndRedirect()
    }
    return Promise.reject(error)
  },
)