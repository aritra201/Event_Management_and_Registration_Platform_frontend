import { Navigate } from 'react-router-dom'

import { useAuthContext } from '@/app/AuthProvider'
import { PageSpinner } from '@/components/PageSpinner'
import { ROLE } from '@/constants/api'

export function RootRedirect() {
  const { bootstrapping, isAuthenticated, roleId, needsOrgSetup } =
    useAuthContext()

  if (bootstrapping) return <PageSpinner />
  if (isAuthenticated && roleId === ROLE.ADMIN) {
    return <Navigate to="/admin" replace />
  }
  if (isAuthenticated && roleId === ROLE.ORG) {
    return (
      <Navigate
        to={needsOrgSetup ? '/complete-organization' : '/dashboard'}
        replace
      />
    )
  }
  return <Navigate to="/login" replace />
}