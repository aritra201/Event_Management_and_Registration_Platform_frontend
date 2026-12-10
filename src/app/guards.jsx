import { Navigate, Outlet } from 'react-router-dom'

import { ROLE } from '@/constants/api'
import { hasTokens, getStoredUser } from '@/lib/auth-storage'

/** @param {{ children?: import('react').ReactNode }} props */
export function RequireOrg({ children }) {
  const user = getStoredUser()
  if (!hasTokens() || user?.role_id !== ROLE.ORG) {
    return <Navigate to="/login" replace />
  }
  return children ?? <Outlet />
}

/** @param {{ children?: import('react').ReactNode }} props */
export function RequireAdmin({ children }) {
  const user = getStoredUser()
  if (!hasTokens() || user?.role_id !== ROLE.ADMIN) {
    return <Navigate to="/admin/login" replace />
  }
  return children ?? <Outlet />
}

/** @param {{ children?: import('react').ReactNode }} props */
export function GuestOnly({ children }) {
  const user = getStoredUser()
  if (hasTokens() && user?.role_id === ROLE.ADMIN) {
    return <Navigate to="/admin" replace />
  }
  if (hasTokens() && user?.role_id === ROLE.ORG) {
    return <Navigate to="/dashboard" replace />
  }
  return children ?? <Outlet />
}