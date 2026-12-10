import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useAuthContext } from '@/app/AuthProvider'
import { ROLE } from '@/constants/api'
import { persistAuthSession } from '@/features/auth/api'

export function usePostAuthNavigation() {
  const navigate = useNavigate()
  const { applySession } = useAuthContext()

  return async function completeAuth(session, { successMessage = 'Welcome!' } = {}) {
    persistAuthSession(session)

    if (session.publicUserData?.role_id === ROLE.ADMIN) {
      await applySession(session)
      toast.success(successMessage)
      navigate('/admin', { replace: true })
      return
    }

    const result = await applySession(session)
    toast.success(successMessage)

    if (result?.needsOrgSetup) {
      navigate('/complete-organization', { replace: true })
    } else {
      navigate('/dashboard', { replace: true })
    }
  }
}