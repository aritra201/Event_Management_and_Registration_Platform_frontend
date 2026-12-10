import { z } from 'zod'

import { EVENT_MODES } from '@/constants/api'

export const createEventSchema = z.object({
  name: z
    .string()
    .min(3, 'Event name must be at least 3 characters')
    .max(255, 'Event name is too long'),
  description: z.string().max(5000).optional().or(z.literal('')),
  category: z.string().max(80).optional().or(z.literal('')),
  mode: z.enum(['online', 'offline', 'hybrid', '']).optional(),
})

export const eventBasicsSchema = createEventSchema

export const eventDetailsSchema = z
  .object({
    name: z
      .string()
      .min(3, 'Event name must be at least 3 characters')
      .max(255, 'Event name is too long'),
    description: z.string().max(5000).optional().or(z.literal('')),
    category: z.string().max(80).optional().or(z.literal('')),
    mode: z.enum(['online', 'offline', 'hybrid', '']).optional(),
    start_date: z.string().optional().or(z.literal('')),
    end_date: z.string().optional().or(z.literal('')),
    start_time: z.string().optional().or(z.literal('')),
    end_time: z.string().optional().or(z.literal('')),
    venue: z.string().max(255).optional().or(z.literal('')),
    online_link: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine((v) => !v || /^https?:\/\/.+/i.test(v), 'Enter a valid URL'),
    organizer_name: z.string().max(255).optional().or(z.literal('')),
    contact_email: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email'),
    contact_phone: z.string().max(20).optional().or(z.literal('')),
    banner_url: z.string().optional().or(z.literal('')),
    logo_url: z.string().optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    const mode = data.mode
    if (
      (mode === 'offline' || mode === 'hybrid') &&
      !data.venue?.trim()
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Venue is required for offline or hybrid events',
        path: ['venue'],
      })
    }
    if (data.start_date && data.end_date && data.end_date < data.start_date) {
      ctx.addIssue({
        code: 'custom',
        message: 'End date must be on or after start date',
        path: ['end_date'],
      })
    }
    if (
      data.start_date &&
      data.end_date &&
      data.start_date === data.end_date &&
      data.start_time &&
      data.end_time &&
      data.end_time <= data.start_time
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'End time must be after start time on the same day',
        path: ['end_time'],
      })
    }
  })

export const MODE_OPTIONS = EVENT_MODES.map((m) => ({
  value: m,
  label: m.charAt(0).toUpperCase() + m.slice(1),
}))