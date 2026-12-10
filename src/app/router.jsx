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
import { EventLayout } from '@/features/events/components/EventLayout'
import { CreateEventPage } from '@/features/events/pages/CreateEventPage'
import { EventEditPage } from '@/features/events/pages/EventEditPage'
import { EventModulePlaceholderPage } from '@/features/events/pages/EventModulePlaceholderPage'
import { FormBuilderPage } from '@/features/form-builder/pages/FormBuilderPage'
import { LandingBuilderPage } from '@/features/landing-builder/pages/LandingBuilderPage'
import { TicketsPage } from '@/features/tickets/pages/TicketsPage'
import { OrganizerEventPreviewPage } from '@/features/events/pages/OrganizerEventPreviewPage'
import { EventOverviewPage } from '@/features/events/pages/EventOverviewPage'
import { EventsListPage } from '@/features/events/pages/EventsListPage'
import { ProfilePage } from '@/features/profile/pages/ProfilePage'
import { ConfirmationPage } from '@/features/public-event/pages/ConfirmationPage'
import { PublicEventPage } from '@/features/public-event/pages/PublicEventPage'
import { RootRedirect } from '@/pages/RootRedirect'

export const router = createBrowserRouter([
  { path: '/', element: <RootRedirect /> },
  { path: '/event/:slug', element: <PublicEventPage /> },
  {
    path: '/event/:slug/confirmation/:code',
    element: <ConfirmationPage />,
  },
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
        path: '/events/:eventId/preview',
        element: <OrganizerEventPreviewPage />,
      },
      {
        element: <OrgLayout />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'events', element: <EventsListPage /> },
          { path: 'events/new', element: <CreateEventPage /> },
          {
            path: 'events/:eventId',
            element: <EventLayout />,
            children: [
              { index: true, element: <EventOverviewPage /> },
              { path: 'edit', element: <EventEditPage /> },
              { path: 'landing', element: <LandingBuilderPage /> },
              { path: 'form', element: <FormBuilderPage /> },
              { path: 'tickets', element: <TicketsPage /> },
              {
                path: 'participants',
                element: (
                  <EventModulePlaceholderPage
                    title="Participants"
                    moduleLabel="Participants list"
                  />
                ),
              },
            ],
          },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])