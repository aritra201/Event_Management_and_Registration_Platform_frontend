import { z } from 'zod'

import { DEFAULT_COUNTRY_CODE } from '@/constants/phone'

export const organizationProfileSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(255, 'Name is too long'),
  description: z.string().max(2000).optional().or(z.literal('')),
  country_code: z
    .string()
    .regex(/^\+\d{1,4}$/, 'Country code must be like +91'),
  phone: z
    .string()
    .regex(/^[0-9]{7,15}$/, 'Phone must be 7–15 digits (no country code)'),
  logo_url: z.string().optional().or(z.literal('')),
})

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(6, 'Enter your current password'),
    new_password: z.string().min(6, 'New password must be at least 6 characters'),
    confirm_password: z.string().min(6, 'Confirm your new password'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })

export function profileDefaults(org) {
  return {
    name: org?.name ?? '',
    description: org?.description ?? '',
    country_code: org?.country_code ?? DEFAULT_COUNTRY_CODE,
    phone: org?.phone ?? '',
    logo_url: org?.logo_url ?? '',
  }
}

export const changePasswordDefaults = {
  current_password: '',
  new_password: '',
  confirm_password: '',
}