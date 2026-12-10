import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { useAuthContext } from '@/app/AuthProvider'
import { DevOtpBanner } from '@/components/DevOtpBanner'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  persistAuthSession,
  resendRegistrationOtpRequest,
  verifyRegistrationOtpRequest,
} from '@/features/auth/api'
import { verifyOtpSchema } from '@/features/auth/schemas'
import { useCooldown } from '@/hooks/useCooldown'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { applySession } = useAuthContext()
  const email = searchParams.get('email') ?? ''
  const devOtpFromNav = location.state?.devOtp
  const { remaining, start, isActive } = useCooldown(30)

  const form = useForm({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { email, otp: '' },
  })

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  useEffect(() => {
    if (email) setValue('email', email)
  }, [email, setValue])

  async function onSubmit(values) {
    try {
      const session = await verifyRegistrationOtpRequest(values)
      persistAuthSession(session)
      const result = await applySession(session)
      toast.success('Email verified — welcome!')
      navigate(
        result?.needsOrgSetup ? '/complete-organization' : '/dashboard',
        { replace: true },
      )
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      for (const [name, msg] of Object.entries(fieldErrors)) {
        setError(name, { message: msg })
      }
      if (!Object.keys(fieldErrors).length) {
        toast.error(getApiMessage(err))
      }
    }
  }

  async function handleResend() {
    if (!email || isActive) return
    try {
      const res = await resendRegistrationOtpRequest({ email })
      start()
      toast.success(res.message ?? 'Code sent')
      if (res.data?.otp) {
        navigate(`/verify-email?email=${encodeURIComponent(email)}`, {
          replace: true,
          state: { devOtp: res.data.otp },
        })
      }
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  if (!email) {
    return (
      <div className="text-center">
        <p className="text-sm text-slate-600">Missing email address.</p>
        <Link to="/signup" className="mt-4 inline-block text-indigo-600">
          Back to signup
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">Verify your email</h2>
      <p className="mt-1 text-sm text-slate-600">
        We sent a 6-digit code to <strong>{email}</strong>.
      </p>

      <DevOtpBanner otp={devOtpFromNav} />

      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <input type="hidden" {...register('email')} />
        <div>
          <Label htmlFor="otp">Verification code</Label>
          <Input
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            className="text-center font-mono text-lg tracking-[0.3em]"
            error={errors.otp?.message}
            {...register('otp')}
          />
        </div>
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Verify and continue
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        <button
          type="button"
          className="font-medium text-indigo-600 disabled:opacity-50"
          disabled={isActive}
          onClick={handleResend}
        >
          {isActive ? `Resend code in ${remaining}s` : 'Resend code'}
        </button>
      </p>
    </div>
  )
}