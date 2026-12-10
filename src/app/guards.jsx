import { Navigate, Outlet } from 'react-router-dom'

import { useAuthContext } from '@/app/AuthProvider'
import { PageSpinner } from '@/components/PageSpinner'
import { ROLE } from '@/constants/api'

export function RequireOrg() {
  const { bootstrapping, isAuthenticated, roleId, needsOrgSetup, organization } =
    useAuthContext()

  if (bootstrapping) return <PageSpinner label="Checking your session…" />
  if (!isAuthenticated || roleId !== ROLE.ORG) {
    return <Navigate to="/login" replace />
  }
  if (needsOrgSetup || !organization) {
    return <Navigate to="/complete-organization" replace />
  }
  return <Outlet />
}

export function RequireOrgSetup() {
  const { bootstrapping, isAuthenticated, roleId, needsOrgSetup } =
    useAuthContext()

  if (bootstrapping) return <PageSpinner label="Loading…" />
  if (!isAuthenticated || roleId !== ROLE.ORG) {
    return <Navigate to="/login" replace />
  }
  if (!needsOrgSetup) {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}

export function RequireAdmin() {
  const { bootstrapping, isAuthenticated, roleId } = useAuthContext()

  if (bootstrapping) return <PageSpinner label="Checking your session…" />
  if (!isAuthenticated || roleId !== ROLE.ADMIN) {
    return <Navigate to="/admin/login" replace />
  }
  return <Outlet />
}

export function GuestOnly() {
  const { bootstrapping, isAuthenticated, roleId, needsOrgSetup } =
    useAuthContext()

  if (bootstrapping) return <PageSpinner label="Loading…" />
  if (isAuthenticated && roleId === ROLE.ADMIN) {
    return <Navigate to="/admin" replace />
  }
  if (isAuthenticated && roleId === ROLE.ORG) {
    if (needsOrgSetup) {
      return <Navigate to="/complete-organization" replace />
    }
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}