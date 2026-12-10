import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { AuthDivider } from '@/components/auth/AuthDivider'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Label } from '@/components/ui/Label'
import { loginRequest } from '@/features/auth/api'
import { usePostAuthNavigation } from '@/features/auth/hooks/usePostAuthNavigation'
import { loginSchema } from '@/features/auth/schemas'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function LoginPage() {
  const navigate = useNavigate()
  const completeAuth = usePostAuthNavigation()

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form

  async function onSubmit(values) {
    try {
      const session = await loginRequest(values)
      await completeAuth(session, { successMessage: 'Welcome back' })
    } catch (err) {
      const status = err.response?.status
      const message = getApiMessage(err, 'Login failed')

      if (status === 403 && message.toLowerCase().includes('verify')) {
        toast.error(message)
        navigate(
          `/verify-email?email=${encodeURIComponent(values.email)}`,
        )
        return
      }

      const fieldErrors = getFieldErrors(err)
      for (const [name, msg] of Object.entries(fieldErrors)) {
        setError(name, { message: msg })
      }
      if (!Object.keys(fieldErrors).length) {
        toast.error(message)
      }
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">Sign in</h2>
      <p className="mt-1 text-sm text-slate-600">
        Manage events and registrations for your organization.
      </p>

      <div className="mt-6">
        <GoogleSignInButton />
      </div>
      <AuthDivider />

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
        </div>
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Sign in with email
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New organization?{' '}
        <Link to="/signup" className="font-medium text-indigo-600 hover:text-indigo-700">
          Create an account
        </Link>
      </p>
    </div>
  )
}