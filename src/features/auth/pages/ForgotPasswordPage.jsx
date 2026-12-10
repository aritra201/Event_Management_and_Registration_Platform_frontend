import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { DevOtpBanner } from '@/components/DevOtpBanner'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  forgotPasswordRequest,
  resendForgotPasswordOtpRequest,
  verifyForgotPasswordOtpRequest,
} from '@/features/auth/api'
import { forgotPasswordSchema, verifyOtpSchema } from '@/features/auth/schemas'
import { useCooldown } from '@/hooks/useCooldown'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [devOtp, setDevOtp] = useState(null)
  const { remaining, start, isActive } = useCooldown(30)

  const emailForm = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const otpForm = useForm({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { email: '', otp: '' },
  })

  async function sendEmail(values) {
    try {
      const res = await forgotPasswordRequest(values)
      setEmail(values.email)
      setDevOtp(res.data?.otp ?? null)
      otpForm.setValue('email', values.email)
      setStep('otp')
      start()
      toast.success(res.message ?? 'Check your email')
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      for (const [name, msg] of Object.entries(fieldErrors)) {
        emailForm.setError(name, { message: msg })
      }
      if (!Object.keys(fieldErrors).length) {
        toast.error(getApiMessage(err))
      }
    }
  }

  async function verifyOtp(values) {
    try {
      const data = await verifyForgotPasswordOtpRequest(values)
      toast.success('Code verified')
      navigate(
        `/reset-password?token=${encodeURIComponent(data.token)}&email=${encodeURIComponent(data.email)}`,
        { replace: true },
      )
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      for (const [name, msg] of Object.entries(fieldErrors)) {
        otpForm.setError(name, { message: msg })
      }
      if (!Object.keys(fieldErrors).length) {
        toast.error(getApiMessage(err))
      }
    }
  }

  async function handleResend() {
    if (!email || isActive) return
    try {
      const res = await resendForgotPasswordOtpRequest({ email })
      setDevOtp(res.data?.otp ?? null)
      start()
      toast.success(res.message ?? 'Code sent')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  if (step === 'otp') {
    const { errors, isSubmitting } = otpForm.formState
    return (
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Enter reset code</h2>
        <p className="mt-1 text-sm text-slate-600">
          Code sent to <strong>{email}</strong>, or use the link from your email.
        </p>
        <DevOtpBanner otp={devOtp} label="Dev reset code" />
        <form
          className="mt-6 space-y-4"
          onSubmit={otpForm.handleSubmit(verifyOtp)}
          noValidate
        >
          <input type="hidden" {...otpForm.register('email')} />
          <div>
            <Label htmlFor="otp">Verification code</Label>
            <Input
              id="otp"
              inputMode="numeric"
              maxLength={6}
              className="text-center font-mono text-lg tracking-[0.3em]"
              error={errors.otp?.message}
              {...otpForm.register('otp')}
            />
          </div>
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Continue
          </Button>
        </form>
        <p className="mt-4 text-center text-sm">
          <button
            type="button"
            className="font-medium text-indigo-600 disabled:opacity-50"
            disabled={isActive}
            onClick={handleResend}
          >
            {isActive ? `Resend in ${remaining}s` : 'Resend code'}
          </button>
        </p>
      </div>
    )
  }

  const { errors, isSubmitting } = emailForm.formState

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">Forgot password</h2>
      <p className="mt-1 text-sm text-slate-600">
        We&apos;ll email a reset link or verification code.
      </p>
      <form
        className="mt-6 space-y-4"
        onSubmit={emailForm.handleSubmit(sendEmail)}
        noValidate
      >
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...emailForm.register('email')}
          />
        </div>
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Send reset instructions
        </Button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="text-indigo-600">
          Back to sign in
        </Link>
      </p>
    </div>
  )
}