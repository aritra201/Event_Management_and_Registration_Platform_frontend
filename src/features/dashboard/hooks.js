import { useQuery } from '@tanstack/react-query'

import { fetchDashboardSummary } from '@/features/dashboard/api'

export const dashboardKeys = {
  summary: ['dashboard', 'summary'],
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: dashboardKeys.summary,
    queryFn: fetchDashboardSummary,
  })
}