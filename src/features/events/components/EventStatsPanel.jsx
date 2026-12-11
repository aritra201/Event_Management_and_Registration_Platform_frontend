import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { PageSpinner } from '@/components/PageSpinner'
import { useEventStats } from '@/features/events/hooks'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'

/**
 * @param {{ eventId: string | number, className?: string }} props
 */
export function EventStatsPanel({ eventId, className }) {
  const { data, isLoading, isError } = useEventStats(eventId)

  if (isLoading) return <PageSpinner label="Loading stats…" />
  if (isError || !data) {
    return (
      <p className="text-sm text-slate-600">Registration stats are unavailable.</p>
    )
  }

  const chartData = (data.overTime || []).map((row) => ({
    date: row.date,
    label: formatChartDate(row.date),
    count: row.count,
  }))

  const categories = (data.perCategory || []).filter((c) => c.is_active !== false)

  return (
    <div className={cn('space-y-6', className)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Confirmed registrations" value={data.total} />
        <StatCard
          label="Seats remaining"
          value={data.seatsRemaining != null ? data.seatsRemaining : '—'}
        />
      </div>

      {categories.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Tickets filled</h3>
          <ul className="mt-3 space-y-4">
            {categories.map((cat) => (
              <li key={cat.id}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-800">{cat.name}</span>
                  <span className="text-slate-500">
                    {cat.registered ?? 0} / {cat.quantity}
                  </span>
                </div>
                <ProgressBar value={cat.registered ?? 0} max={cat.quantity} />
                <p className="mt-1 text-xs text-slate-500">{cat.remaining} remaining</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {chartData.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Registrations over time
          </h3>
          <div className="mt-3 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={32} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">No registration trend data yet.</p>
      )}
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  )
}

function formatChartDate(value) {
  if (!value) return ''
  if (typeof value === 'string' && value.includes('-')) {
    return formatDate(value.slice(0, 10), { month: 'short', day: 'numeric' })
  }
  return formatDate(String(value), { month: 'short', day: 'numeric' })
}

function ProgressBar({ value, max }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
      <div
        className="h-full rounded-full bg-indigo-600 transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}