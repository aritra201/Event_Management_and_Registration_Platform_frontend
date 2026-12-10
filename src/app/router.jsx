import { createBrowserRouter } from 'react-router-dom'

import { SetupHomePage } from '@/pages/SetupHomePage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <SetupHomePage />,
  },
  // Auth, dashboard, events, and public routes are added module-by-module.
])