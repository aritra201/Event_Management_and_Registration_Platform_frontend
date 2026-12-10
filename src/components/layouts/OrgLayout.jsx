import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useAuthContext } from '@/app/AuthProvider'
import { Button } from '@/components/ui/Button'
import { logoutRequest } from '@/features/auth/api'
import { cn } from '@/lib/cn'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/events', label: 'Events', icon: CalendarDays },
  { to: '/profile', label: 'Profile', icon: UserCircle },
]

export function OrgLayout() {
  const { organization, user, signOutLocal } = useAuthContext()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logoutRequest()
    } catch {
      signOutLocal()
    } finally {
      signOutLocal()
      toast.success('Signed out')
      navigate('/login', { replace: true })
      setLoggingOut(false)
    }
  }

  const orgName = organization?.name ?? 'Organization'

  const sidebar = (
    <>
      <div className="border-b border-slate-200 px-4 py-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          EMRP
        </p>
        <p className="mt-2 truncate font-semibold text-slate-900">{orgName}</p>
        <p className="truncate text-xs text-slate-500">{user?.email}</p>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-700 hover:bg-slate-100',
              )
            }
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200 p-3">
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={handleLogout}
          loading={loggingOut}
        >
          <LogOut className="size-4" />
          Sign out
        </Button>
      </div>
    </>
  )

  return (
    <div className="flex min-h-svh bg-slate-50">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        {sidebar}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <button
              type="button"
              className="absolute right-3 top-3 rounded p-2 text-slate-600 hover:bg-slate-100"
              onClick={() => setMobileOpen(false)}
              aria-label="Close"
            >
              <X className="size-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
          {organization?.logo_url ? (
            <img
              src={organization.logo_url}
              alt=""
              className="size-9 rounded-lg border border-slate-200 object-cover"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-900">{orgName}</p>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}