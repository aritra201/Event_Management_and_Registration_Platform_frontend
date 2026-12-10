import { z } from 'zod'

import { DEFAULT_COUNTRY_CODE } from '@/constants/phone'

const passwordSignup = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must contain at least one letter')
  .regex(/\d/, 'Password must contain at least one number')

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signupSchema = z.object({
  organization_name: z
    .string()
    .min(2, 'Organization name must be at least 2 characters')
    .max(255, 'Organization name is too long'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  country_code: z
    .string()
    .regex(/^\+\d{1,4}$/, 'Country code must be like +91'),
  phone: z
    .string()
    .regex(/^[0-9]{7,15}$/, 'Phone must be 7–15 digits (no country code)'),
  password: passwordSignup,
  description: z.string().max(2000).optional().or(z.literal('')),
})

export const signupDefaults = {
  organization_name: '',
  email: '',
  country_code: DEFAULT_COUNTRY_CODE,
  phone: '',
  password: '',
  description: '',
}

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z
    .string()
    .length(6, 'Enter the 6-digit code')
    .regex(/^\d{6}$/, 'Code must be numeric'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
})

export const completeOrganizationSchema = z.object({
  name: z
    .string()
    .min(2, 'Organization name must be at least 2 characters')
    .max(255, 'Organization name is too long'),
  country_code: z
    .string()
    .regex(/^\+\d{1,4}$/, 'Country code must be like +91'),
  phone: z
    .string()
    .regex(/^[0-9]{7,15}$/, 'Phone must be 7–15 digits (no country code)'),
  description: z.string().max(2000).optional().or(z.literal('')),
})

export const completeOrganizationDefaults = {
  name: '',
  country_code: DEFAULT_COUNTRY_CODE,
  phone: '',
  description: '',
}

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is missing'),
    new_password: z.string().min(6, 'Password must be at least 6 characters'),
    confirm_password: z.string().min(6, 'Confirm your password'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })