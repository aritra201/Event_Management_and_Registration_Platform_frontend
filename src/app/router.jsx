import { createBrowserRouter, Navigate } from 'react-router-dom'

import { GuestOnly, RequireAdmin, RequireOrg, RequireOrgSetup } from '@/app/guards'
import { AuthLayout } from '@/components/layouts/AuthLayout'
import { OrgLayout } from '@/components/layouts/OrgLayout'
import { AdminHomePage } from '@/features/admin/pages/AdminHomePage'
import { AdminLoginPage } from '@/features/admin/pages/AdminLoginPage'
import { CompleteOrganizationPage } from '@/features/auth/pages/CompleteOrganizationPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { SignupPage } from '@/features/auth/pages/SignupPage'
import { VerifyEmailPage } from '@/features/auth/pages/VerifyEmailPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { EventsPlaceholderPage } from '@/features/events/pages/EventsPlaceholderPage'
import { ProfilePlaceholderPage } from '@/features/profile/pages/ProfilePlaceholderPage'
import { RootRedirect } from '@/pages/RootRedirect'

export const router = createBrowserRouter([
  { path: '/', element: <RootRedirect /> },
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'signup', element: <SignupPage /> },
          { path: 'verify-email', element: <VerifyEmailPage /> },
          { path: 'forgot-password', element: <ForgotPasswordPage /> },
          { path: 'reset-password', element: <ResetPasswordPage /> },
        ],
      },
    ],
  },
  { path: '/admin/login', element: <AdminLoginPage /> },
  {
    element: <RequireOrgSetup />,
    children: [{ path: '/complete-organization', element: <CompleteOrganizationPage /> }],
  },
  {
    element: <RequireAdmin />,
    children: [
      {
        path: '/admin',
        element: (
          <div className="min-h-svh bg-slate-900">
            <AdminHomePage />
          </div>
        ),
      },
    ],
  },
  {
    element: <RequireOrg />,
    children: [
      {
        element: <OrgLayout />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'events', element: <EventsPlaceholderPage /> },
          { path: 'profile', element: <ProfilePlaceholderPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])