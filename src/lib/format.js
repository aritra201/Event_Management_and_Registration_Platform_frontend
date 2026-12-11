/** Parse YYYY-MM-DD without timezone shift (date-only values from API). */
export function parseDateOnly(isoDate) {
  if (!isoDate) return null
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function formatDate(isoDate, options = { dateStyle: 'medium' }) {
  const date = parseDateOnly(isoDate)
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-IN', options).format(date)
}

/** API times may be HH:mm:ss; display as HH:mm or locale 12h. */
export function formatDateTime(iso) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

/** registration_start_at / registration_end_at may be ISO datetimes from the API. */
export function formatRegistrationScheduleAt(iso) {
  if (!iso) return null
  const str = String(iso)
  const datePart = str.slice(0, 10)
  if (/^\d{4}-\d{2}-\d{2}$/.test(datePart) && str.length <= 10) {
    return formatDate(datePart, { dateStyle: 'long' })
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return formatDateTime(iso)
  }
  return formatDateTime(iso)
}

export function formatTime(timeStr) {
  if (!timeStr) return '—'
  const [h, m] = timeStr.split(':')
  if (h === undefined) return timeStr
  const date = new Date()
  date.setHours(Number(h), Number(m ?? 0), 0, 0)
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function eventStatusLabel(status) {
  const labels = {
    draft: 'Draft',
    published: 'Live',
    unpublished: 'Unpublished',
    closed: 'Closed',
    cancelled: 'Cancelled',
    taken_down: 'Taken down',
  }
  return labels[status] ?? status
}