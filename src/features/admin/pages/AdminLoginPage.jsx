import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useAuthContext } from '@/app/AuthProvider'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Label } from '@/components/ui/Label'
import { ROLE } from '@/constants/api'
import { loginRequest, logoutRequest, persistAuthSession } from '@/features/auth/api'
import { loginSchema } from '@/features/auth/schemas'
import { hasTokens } from '@/lib/auth-storage'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const { bootstrapping, isAuthenticated, roleId, applySession, signOutLocal } =
    useAuthContext()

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
      if (Number(session.publicUserData?.role_id) !== ROLE.ADMIN) {
        if (hasTokens()) {
          try {
            await logoutRequest()
          } catch {
            signOutLocal()
          }
        }
        signOutLocal()
        toast.error('Not an admin account')
        return
      }
      persistAuthSession(session)
      await applySession(session)
      toast.success('Admin signed in')
      navigate('/admin', { replace: true })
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

  if (!bootstrapping && isAuthenticated && roleId === ROLE.ADMIN) {
    return <Navigate to="/admin" replace />
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-800 p-8 text-slate-100 shadow-xl">
        <h1 className="text-xl font-semibold">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate-400">Platform administrator access</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <Label className="text-slate-300" htmlFor="email">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              className="border-slate-600 bg-slate-900"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>
          <div>
            <Label className="text-slate-300" htmlFor="password">
              Password
            </Label>
            <PasswordInput
              id="password"
              className="border-slate-600 bg-slate-900"
              error={errors.password?.message}
              {...register('password')}
            />
          </div>
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Sign in
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          <Link to="/login" className="text-indigo-300 hover:text-indigo-200">
            Organization login
          </Link>
        </p>
      </div>
    </div>
  )
}