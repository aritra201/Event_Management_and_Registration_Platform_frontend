import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { AuthDivider } from '@/components/auth/AuthDivider'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { COUNTRY_CODE_OPTIONS } from '@/constants/phone'
import { registerRequest } from '@/features/auth/api'
import { signupDefaults, signupSchema } from '@/features/auth/schemas'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function SignupPage() {
  const navigate = useNavigate()

  const form = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: signupDefaults,
  })

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form

  async function onSubmit(values) {
    try {
      const payload = {
        ...values,
        description: values.description?.trim() || undefined,
      }
      const res = await registerRequest(payload)
      toast.success(res.message ?? 'Check your email for a verification code')
      navigate(`/verify-email?email=${encodeURIComponent(values.email)}`, {
        state: { devOtp: res.data?.otp },
      })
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

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">
        Register your organization
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Use Google for a faster start, or register with email. Logo upload is available
        in Profile after sign-in.
      </p>

      <div className="mt-6">
        <GoogleSignInButton variant="signup" />
      </div>
      <AuthDivider />

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <Label htmlFor="organization_name">Organization name</Label>
          <Input
            id="organization_name"
            error={errors.organization_name?.message}
            {...register('organization_name')}
          />
        </div>
        <div>
          <Label htmlFor="email">Work email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-1">
            <Label htmlFor="country_code">Code</Label>
            <Controller
              control={control}
              name="country_code"
              render={({ field }) => (
                <Select id="country_code" error={errors.country_code?.message} {...field}>
                  {COUNTRY_CODE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              )}
            />
          </div>
          <div className="col-span-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="Digits only"
              error={errors.phone?.message}
              {...register('phone')}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <p className="mt-1 text-xs text-slate-500">
            At least 8 characters with one letter and one number.
          </p>
        </div>
        <div>
          <Label htmlFor="description">Description (optional)</Label>
          <Textarea id="description" rows={3} {...register('description')} />
        </div>
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Continue
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-700">
          Sign in
        </Link>
      </p>
    </div>
  )
}