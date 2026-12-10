import { emptyToNull, toApiTime, toTimeInputValue } from '@/lib/event-payload'

/** @param {Record<string, unknown>} event */
export function eventToFormValues(event) {
  return {
    name: event.name ?? '',
    description: event.description ?? '',
    category: event.category ?? '',
    mode: event.mode ?? '',
    start_date: event.start_date ?? '',
    end_date: event.end_date ?? '',
    start_time: toTimeInputValue(event.start_time),
    end_time: toTimeInputValue(event.end_time),
    venue: event.venue ?? '',
    online_link: event.online_link ?? '',
    organizer_name: event.organizer_name ?? '',
    contact_email: event.contact_email ?? '',
    contact_phone: event.contact_phone ?? '',
    banner_url: event.banner_url ?? '',
    logo_url: event.logo_url ?? '',
  }
}

/** @param {Record<string, string>} values */
export function buildUpdatePayload(values) {
  return {
    name: values.name.trim(),
    description: emptyToNull(values.description),
    category: emptyToNull(values.category),
    mode: emptyToNull(values.mode),
    start_date: emptyToNull(values.start_date),
    end_date: emptyToNull(values.end_date),
    start_time: toApiTime(values.start_time),
    end_time: toApiTime(values.end_time),
    venue: emptyToNull(values.venue),
    online_link: emptyToNull(values.online_link),
    organizer_name: emptyToNull(values.organizer_name),
    contact_email: emptyToNull(values.contact_email),
    contact_phone: emptyToNull(values.contact_phone),
    banner_url: emptyToNull(values.banner_url),
    logo_url: emptyToNull(values.logo_url),
  }
}

/** @param {Record<string, string>} values */
export function buildCreatePayload(values) {
  return {
    name: values.name.trim(),
    description: emptyToNull(values.description),
    category: emptyToNull(values.category),
    mode: emptyToNull(values.mode),
  }
}