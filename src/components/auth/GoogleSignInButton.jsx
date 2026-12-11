import { GoogleLogin } from '@react-oauth/google'
import { useLayoutEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { googleAuthRequest } from '@/features/auth/api'
import { usePostAuthNavigation } from '@/features/auth/hooks/usePostAuthNavigation'
import { getApiMessage } from '@/lib/errors'

/** Google Identity Services max button width (pixels). */
const MAX_GSI_WIDTH = 400

/**
 * @param {{ variant?: 'signin' | 'signup' }} props
 */
export function GoogleSignInButton({ variant = 'signin' }) {
  const completeAuth = usePostAuthNavigation()
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const containerRef = useRef(null)
  const [btnWidth, setBtnWidth] = useState(0)

  const buttonText = variant === 'signup' ? 'signup_with' : 'continue_with'

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return

    const measure = () => {
      const w = el.getBoundingClientRect().width
      const px = Math.min(MAX_GSI_WIDTH, Math.max(0, Math.floor(w)))
      setBtnWidth((prev) => (prev === px ? prev : px))
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  if (!clientId) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs text-amber-900">
        Google sign-in is disabled: set{' '}
        <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> in{' '}
        <code className="font-mono">.env</code> (must match backend{' '}
        <code className="font-mono">GOOGLE_CLIENT_ID</code>).
      </p>
    )
  }

  return (
    <div ref={containerRef} className="google-sign-in-container w-full">
      {btnWidth > 0 ? (
        <GoogleLogin
          theme="outline"
          size="large"
          shape="rectangular"
          logo_alignment="left"
          width={String(btnWidth)}
          text={buttonText}
          use_fedcm_for_button={false}
          onSuccess={async (response) => {
            const idToken = response.credential
            if (!idToken) {
              toast.error('Google did not return a sign-in token')
              return
            }
            try {
              const session = await googleAuthRequest(idToken)
              const message = session.isNewUser
                ? 'Google account connected'
                : 'Welcome back'
              await completeAuth(session, { successMessage: message })
            } catch (err) {
              toast.error(getApiMessage(err, 'Google sign-in failed'))
            }
          }}
          onError={() => {
            toast.error('Google sign-in was cancelled or failed')
          }}
        />
      ) : (
        <div
          className="h-11 w-full rounded-lg bg-slate-100"
          aria-hidden
          role="presentation"
        />
      )}
    </div>
  )
}