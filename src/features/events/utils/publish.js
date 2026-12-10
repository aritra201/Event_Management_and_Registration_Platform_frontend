const MISSING_FIX = {
  name: { label: 'Event name', path: (id) => `/events/${id}/edit` },
  start_date: { label: 'Start date', path: (id) => `/events/${id}/edit` },
  start_time: { label: 'Start time', path: (id) => `/events/${id}/edit` },
  end_time: { label: 'End time', path: (id) => `/events/${id}/edit` },
  mode: { label: 'Event mode', path: (id) => `/events/${id}/edit` },
  venue: { label: 'Venue', path: (id) => `/events/${id}/edit` },
  event_schedule: { label: 'Event schedule', path: (id) => `/events/${id}/edit` },
  registration_window: { label: 'Registration window', path: (id) => `/events/${id}/tickets` },
  landing_page_heading: { label: 'Landing page heading', path: (id) => `/events/${id}/landing` },
  ticket_category: { label: 'Ticket categories', path: (id) => `/events/${id}/tickets` },
  form_fields: { label: 'Registration form', path: (id) => `/events/${id}/form` },
}

/** @param {unknown} err */
export function getPublishMissing(err) {
  const missing = err?.response?.data?.data?.missing
  return Array.isArray(missing) ? missing : null
}

/** @param {string} key @param {string | number} eventId */
export function publishMissingLink(key, eventId) {
  const entry = MISSING_FIX[key]
  if (!entry) return null
  return { label: entry.label, to: entry.path(eventId) }
}