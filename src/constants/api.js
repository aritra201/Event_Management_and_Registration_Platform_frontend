export const EVENT_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  UNPUBLISHED: 'unpublished',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
  TAKEN_DOWN: 'taken_down',
}

export const EVENT_MODES = ['online', 'offline', 'hybrid']

export const REGISTRATION_STATUS = {
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
}

export const REGISTRATION_STATE = {
  OPEN: 'open',
  NOT_STARTED: 'not_started',
  CLOSED_MANUAL: 'closed_manual',
  CLOSED_DATE: 'closed_date',
  SOLD_OUT: 'sold_out',
  CANCELLED: 'cancelled',
}

export const FIELD_TYPES = [
  'text',
  'textarea',
  'email',
  'phone',
  'number',
  'dropdown',
  'radio',
  'checkbox',
  'date',
]

export const CHOICE_FIELD_TYPES = ['dropdown', 'radio', 'checkbox']

export const SECTION_TYPES = [
  'about',
  'schedule',
  'speakers',
  'sponsors',
  'venue',
  'faqs',
  'contact',
  'custom',
]

export const TEMPLATES = ['classic', 'modern']

export const ROLE = { ORG: 1, ADMIN: 2 }

export const ORG_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
}