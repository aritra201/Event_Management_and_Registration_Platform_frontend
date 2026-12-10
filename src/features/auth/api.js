import { api } from '@/lib/api'
import { clearSession, setSession } from '@/lib/auth-storage'

/** @param {{ email: string, password: string }} body */
export async function loginRequest(body) {
  const res = await api.post('/auth/login', body)
  return res.data.data
}

/** @param {string} idToken Google ID token (JWT) */
export async function googleAuthRequest(idToken) {
  const res = await api.post('/auth/google', { id_token: idToken })
  return res.data.data
}

/** @param {Record<string, unknown>} body */
export async function registerRequest(body) {
  const res = await api.post('/auth/register', body)
  return res.data
}

/** @param {{ email: string, otp: string }} body */
export async function verifyRegistrationOtpRequest(body) {
  const res = await api.post('/auth/verify-registration-otp', body)
  return res.data.data
}

/** @param {{ email: string }} body */
export async function resendRegistrationOtpRequest(body) {
  const res = await api.post('/auth/resend-registration-otp', body)
  return res.data
}

/** @param {{ email: string }} body */
export async function forgotPasswordRequest(body) {
  const res = await api.post('/auth/forgot-password', body)
  return res.data
}

/** @param {{ email: string, otp: string }} body */
export async function verifyForgotPasswordOtpRequest(body) {
  const res = await api.post('/auth/verify-forgot-password-otp', body)
  return res.data.data
}

/** @param {{ email: string }} body */
export async function resendForgotPasswordOtpRequest(body) {
  const res = await api.post('/auth/resend-forgot-password-otp', body)
  return res.data
}

/** @param {{ token: string, new_password: string, confirm_password: string }} body */
export async function resetPasswordRequest(body) {
  const res = await api.post('/auth/reset-password', body)
  return res.data
}

export function persistAuthSession(session) {
  setSession({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    publicUserData: session.publicUserData,
  })
}

/** @param {{ current_password: string, new_password: string, confirm_password: string }} body */
export async function changePasswordRequest(body) {
  const res = await api.post('/auth/change-password', body)
  return res.data
}

export async function logoutRequest() {
  const refreshToken = localStorage.getItem('refreshToken')
  const accessToken = localStorage.getItem('accessToken')
  try {
    if (refreshToken) {
      await api.post('/auth/logout', {
        refreshToken,
        ...(accessToken ? { accessToken } : {}),
      })
    }
  } finally {
    clearSession()
  }
}