import { GoogleLogin } from '@react-oauth/google'
import { toast } from 'sonner'

import { googleAuthRequest } from '@/features/auth/api'
import { usePostAuthNavigation } from '@/features/auth/hooks/usePostAuthNavigation'
import { getApiMessage } from '@/lib/errors'

export function GoogleSignInButton() {
  const completeAuth = usePostAuthNavigation()
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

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
    <div className="flex w-full justify-center [&>div]:w-full">
      <GoogleLogin
        theme="outline"
        size="large"
        width="100%"
        text="continue_with"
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
    </div>
  )
}