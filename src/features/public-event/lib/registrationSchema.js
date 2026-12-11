import { z } from 'zod'

import {
  DEFAULT_COUNTRY_CODE,
  phoneCountryCodeFieldKey,
  phoneFieldUsesCountryCode,
} from '@/constants/phone'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[0-9]{7,15}$/
const CC_RE = /^\+\d{1,4}$/

const SKIP_PUBLIC_FIELD_TYPES = new Set(['file'])

/** Fields shown on the public registration form (bonus `file` type is not wired). */
export function registrationFormFields(fields) {
  return (fields || []).filter((f) => !SKIP_PUBLIC_FIELD_TYPES.has(f.type))
}

/**
 * @param {Array<Record<string, unknown>>} fields
 */
export function buildRegistrationDefaults(fields) {
  /** @type {Record<string, unknown>} */
  const values = { ticket_category_id: '' }
  for (const field of registrationFormFields(fields)) {
    const key = field.field_key
    if (field.type === 'checkbox') {
      values[key] = []
    } else if (field.type === 'phone' && phoneFieldUsesCountryCode(field)) {
      values[key] = ''
      values[phoneCountryCodeFieldKey(key)] = DEFAULT_COUNTRY_CODE
    } else {
      values[key] = ''
    }
  }
  return values
}

/**
 * @param {Array<Record<string, unknown>>} fields
 */
export function buildRegistrationSchema(fields) {
  /** @type {Record<string, z.ZodTypeAny>} */
  const shape = {
    ticket_category_id: z.coerce
      .number({ invalid_type_error: 'Select a ticket' })
      .int()
      .positive('Select a ticket'),
  }

  for (const field of registrationFormFields(fields)) {
    const key = field.field_key
    const v = field.validation || {}
    const options = (field.options || []).filter(Boolean)

    if (field.type === 'phone') {
      const ccKey = phoneCountryCodeFieldKey(key)
      const usesCc = phoneFieldUsesCountryCode(field)
      if (usesCc) {
        shape[ccKey] = field.is_required
          ? z.string().trim().regex(CC_RE, 'Country code must be like +91')
          : z
              .string()
              .trim()
              .optional()
              .refine((val) => !val || CC_RE.test(val), 'Country code must be like +91')
      }
      let phoneSchema = z.string().trim()
      if (field.is_required) {
        phoneSchema = phoneSchema.min(1, 'This field is required')
      }
      phoneSchema = phoneSchema.refine(
        (val) => !val || PHONE_RE.test(val),
        'Phone must be 7–15 digits (no country code)',
      )
      shape[key] = field.is_required ? phoneSchema : phoneSchema.optional()
      continue
    }

    if (field.type === 'email') {
      let s = z.string().trim()
      if (field.is_required) s = s.min(1, 'This field is required')
      shape[key] = s.refine((val) => !val || EMAIL_RE.test(val), 'Enter a valid email')
      continue
    }

    if (field.type === 'number') {
      const min = v.min !== undefined ? Number(v.min) : undefined
      const max = v.max !== undefined ? Number(v.max) : undefined
      const base = field.is_required
        ? z.coerce.number({ invalid_type_error: 'This field is required' })
        : z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional(),
          )
      let s = base
      if (min !== undefined && !Number.isNaN(min)) {
        s = s.refine(
          (val) => val === undefined || Number(val) >= min,
          `Minimum is ${min}`,
        )
      }
      if (max !== undefined && !Number.isNaN(max)) {
        s = s.refine(
          (val) => val === undefined || Number(val) <= max,
          `Maximum is ${max}`,
        )
      }
      shape[key] = s
      continue
    }

    if (field.type === 'checkbox') {
      let s = z.array(z.string())
      if (field.is_required) {
        s = s.min(1, 'Select at least one option')
      } else {
        s = s.optional().default([])
      }
      if (options.length) {
        s = s.refine(
          (arr) => (arr || []).every((x) => options.includes(x)),
          'Invalid selection',
        )
      }
      shape[key] = s
      continue
    }

    if (field.type === 'dropdown' || field.type === 'radio') {
      let s = z.string().trim()
      if (field.is_required) s = s.min(1, 'This field is required')
      if (options.length) {
        s = s.refine(
          (val) => !val || options.includes(val),
          'Select a valid option',
        )
      }
      shape[key] = s
      continue
    }

    if (field.type === 'date') {
      let s = z.string().trim()
      if (field.is_required) s = s.min(1, 'This field is required')
      shape[key] = s
      continue
    }

    let text = z.string().trim()
    if (field.is_required) text = text.min(1, 'This field is required')
    if (v.minLength != null) {
      text = text.refine(
        (val) => !val || val.length >= v.minLength,
        `Minimum ${v.minLength} characters`,
      )
    }
    if (v.maxLength != null) {
      text = text.refine(
        (val) => !val || val.length <= v.maxLength,
        `Maximum ${v.maxLength} characters`,
      )
    }
    shape[key] = text
  }

  return z.object(shape)
}

/**
 * @param {Record<string, unknown>} values
 * @param {Array<Record<string, unknown>>} fields
 */
export function buildAnswersPayload(values, fields) {
  /** @type {Record<string, unknown>} */
  const answers = {}

  for (const field of registrationFormFields(fields)) {
    const key = field.field_key
    let value = values[key]

    if (field.type === 'checkbox') {
      answers[key] = Array.isArray(value) && value.length ? value : null
      continue
    }

    if (field.type === 'number') {
      if (value === '' || value === undefined || value === null) {
        answers[key] = null
      } else {
        answers[key] = Number(value)
      }
      continue
    }

    if (field.type === 'phone') {
      const str = typeof value === 'string' ? value.trim() : ''
      answers[key] = str || null
      if (phoneFieldUsesCountryCode(field)) {
        const ccKey = phoneCountryCodeFieldKey(key)
        const cc = values[ccKey]
        answers[ccKey] = typeof cc === 'string' && cc.trim() ? cc.trim() : null
      }
      continue
    }

    if (typeof value === 'string') {
      answers[key] = value.trim() || null
    } else {
      answers[key] = value ?? null
    }
  }

  return answers
}

/** @param {Record<string, unknown>} payload */
export function effectiveRegistrationState(payload) {
  const event = payload?.event || {}
  if (event.status === 'cancelled') return 'cancelled'
  if (event.status === 'closed' || event.status === 'taken_down') return 'closed_manual'
  return payload?.registration_state || 'closed_manual'
}