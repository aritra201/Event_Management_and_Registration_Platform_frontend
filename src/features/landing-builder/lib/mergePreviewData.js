import { DEFAULT_THEME } from '@/features/landing-builder/constants/sectionDefaults'

const PUBLIC_EVENT_KEYS = [
  'name',
  'slug',
  'description',
  'category',
  'mode',
  'venue',
  'online_link',
  'start_date',
  'end_date',
  'start_time',
  'end_time',
  'organizer_name',
  'contact_email',
  'contact_phone',
  'banner_url',
  'logo_url',
  'status',
  'registration_start_at',
  'registration_end_at',
]

/** @param {Record<string, unknown>} event */
/** @param {Record<string, unknown> | null | undefined} landing */
export function landingToPageForm(landing) {
  if (!landing) return null
  return {
    template: landing.template || 'classic',
    heading: landing.heading || '',
    subheading: landing.subheading || '',
    cta_text: landing.cta_text || '',
    hero_image_url: landing.hero_image_url || null,
    highlights: [...(landing.highlights || [])],
    theme: { ...DEFAULT_THEME, ...(landing.theme || {}) },
    seo_title: landing.seo_title || '',
    seo_description: landing.seo_description || '',
  }
}

export function pickPublicEvent(event) {
  /** @type {Record<string, unknown>} */
  const out = {}
  for (const key of PUBLIC_EVENT_KEYS) {
    if (event?.[key] !== undefined) out[key] = event[key]
  }
  return out
}

/**
 * Merge owner landing editor state into a renderer payload.
 * Uses GET /preview when available; falls back to event + landing + form fields.
 *
 * @param {{
 *   previewPayload?: Record<string, unknown> | null
 *   event: Record<string, unknown>
 *   landing?: Record<string, unknown> | null
 *   pageForm: Record<string, unknown> | null
 *   formFields?: Array<Record<string, unknown>>
 * }} args
 */
export function mergePreviewData({
  previewPayload,
  event,
  landing,
  pageForm,
  formFields = [],
}) {
  if (!pageForm || !landing) return null

  const resolvedHeading =
    (typeof pageForm.heading === 'string' && pageForm.heading.trim()) ||
    (typeof event?.name === 'string' && event.name) ||
    (typeof landing.heading === 'string' && landing.heading.trim()) ||
    ''
  const pageFormResolved = { ...pageForm, heading: resolvedHeading }

  const sections = [...(landing.sections || [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  )

  const base =
    previewPayload ??
    ({
      event: pickPublicEvent(event),
      form_fields: formFields,
      ticket_categories: [],
      seats_remaining: null,
      // Safe default when /preview is unavailable — avoid showing a live form incorrectly.
      registration_state: 'closed_manual',
    })

  return {
    ...base,
    event: base.event ?? pickPublicEvent(event),
    form_fields:
      Array.isArray(base.form_fields) && base.form_fields.length
        ? base.form_fields
        : formFields,
    landing_page: {
      ...(previewPayload?.landing_page || landing),
      ...pageFormResolved,
      sections,
    },
  }
}