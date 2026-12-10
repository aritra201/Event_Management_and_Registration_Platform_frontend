import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Label } from '@/components/ui/Label'
import { resetPasswordRequest } from '@/features/auth/api'
import { resetPasswordSchema } from '@/features/auth/schemas'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''

  const form = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      new_password: '',
      confirm_password: '',
    },
  })

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  useEffect(() => {
    if (token) setValue('token', token)
  }, [token, setValue])

  async function onSubmit(values) {
    try {
      const res = await resetPasswordRequest(values)
      toast.success(res.message ?? 'Password updated')
      navigate('/login', { replace: true })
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

  if (!token) {
    return (
      <div className="text-center">
        <p className="text-sm text-slate-600">Invalid or missing reset link.</p>
        <Link to="/forgot-password" className="mt-4 inline-block text-indigo-600">
          Request a new reset
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">Set a new password</h2>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <input type="hidden" {...register('token')} />
        <div>
          <Label htmlFor="new_password">New password</Label>
          <PasswordInput
            id="new_password"
            autoComplete="new-password"
            error={errors.new_password?.message}
            {...register('new_password')}
          />
        </div>
        <div>
          <Label htmlFor="confirm_password">Confirm password</Label>
          <PasswordInput
            id="confirm_password"
            autoComplete="new-password"
            error={errors.confirm_password?.message}
            {...register('confirm_password')}
          />
        </div>
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Update password
        </Button>
      </form>
    </div>
  )
}