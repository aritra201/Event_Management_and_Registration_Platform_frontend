import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { ROLE } from '@/constants/api'
import { fetchOrganizationMe } from '@/features/organization/api'
import {
  clearSession,
  getStoredUser,
  hasTokens,
  setSession,
} from '@/lib/auth-storage'
import { isMissingOrganizationError } from '@/lib/org-profile'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [bootstrapping, setBootstrapping] = useState(true)
  const [user, setUser] = useState(() => getStoredUser())
  const [organization, setOrganization] = useState(null)
  const [needsOrgSetup, setNeedsOrgSetup] = useState(false)

  const applyOrgProfile = useCallback((profile) => {
    setOrganization(profile.organization)
    setNeedsOrgSetup(false)
    setSession({
      accessToken: localStorage.getItem('accessToken'),
      refreshToken: localStorage.getItem('refreshToken'),
      publicUserData: profile.user,
    })
    setUser(profile.user)
  }, [])

  const reloadOrganization = useCallback(async () => {
    const profile = await fetchOrganizationMe()
    applyOrgProfile(profile)
    return profile
  }, [applyOrgProfile])

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      if (!hasTokens()) {
        if (!cancelled) {
          setUser(null)
          setOrganization(null)
          setNeedsOrgSetup(false)
          setBootstrapping(false)
        }
        return
      }

      const stored = getStoredUser()
      if (stored?.role_id === ROLE.ADMIN) {
        if (!cancelled) {
          setUser(stored)
          setNeedsOrgSetup(false)
          setBootstrapping(false)
        }
        return
      }

      try {
        const profile = await fetchOrganizationMe()
        if (!cancelled) applyOrgProfile(profile)
      } catch (err) {
        if (isMissingOrganizationError(err)) {
          if (!cancelled) {
            setUser(stored)
            setOrganization(null)
            setNeedsOrgSetup(true)
          }
        } else {
          clearSession()
          if (!cancelled) {
            setUser(null)
            setOrganization(null)
            setNeedsOrgSetup(false)
          }
        }
      } finally {
        if (!cancelled) setBootstrapping(false)
      }
    }

    bootstrap()
    return () => {
      cancelled = true
    }
  }, [applyOrgProfile])

  const applySession = useCallback(
    async (session) => {
      persistLocalSession(session)
      setUser(session.publicUserData)

      if (session.publicUserData?.role_id !== ROLE.ORG) {
        setOrganization(null)
        setNeedsOrgSetup(false)
        return { needsOrgSetup: false }
      }

      try {
        const profile = await fetchOrganizationMe()
        applyOrgProfile(profile)
        return { needsOrgSetup: false }
      } catch (err) {
        if (isMissingOrganizationError(err)) {
          setOrganization(null)
          setNeedsOrgSetup(true)
          return { needsOrgSetup: true }
        }
        throw err
      }
    },
    [applyOrgProfile],
  )

  const signOutLocal = useCallback(() => {
    clearSession()
    setUser(null)
    setOrganization(null)
    setNeedsOrgSetup(false)
  }, [])

  const value = useMemo(
    () => ({
      bootstrapping,
      isAuthenticated: Boolean(user && hasTokens()),
      user,
      organization,
      needsOrgSetup,
      roleId: user?.role_id ?? null,
      applySession,
      reloadOrganization,
      signOutLocal,
    }),
    [
      applySession,
      bootstrapping,
      needsOrgSetup,
      organization,
      reloadOrganization,
      signOutLocal,
      user,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function persistLocalSession(session) {
  setSession({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    publicUserData: session.publicUserData,
  })
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider')
  return ctx
}