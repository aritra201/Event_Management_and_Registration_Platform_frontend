import { getStoredUser, hasTokens } from '@/lib/auth-storage'

/**
 * Lightweight auth read from localStorage. Full session validation comes in the auth module.
 */
export function useAuth() {
  const user = getStoredUser()
  return {
    isAuthenticated: hasTokens(),
    user,
    roleId: user?.role_id ?? null,
  }
}