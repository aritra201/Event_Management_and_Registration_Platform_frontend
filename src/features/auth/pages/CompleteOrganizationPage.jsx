import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useAuthContext } from '@/app/AuthProvider'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { COUNTRY_CODE_OPTIONS } from '@/constants/phone'
import {
  completeOrganizationDefaults,
  completeOrganizationSchema,
} from '@/features/auth/schemas'
import { setupOrganizationRequest } from '@/features/organization/api'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function CompleteOrganizationPage() {
  const navigate = useNavigate()
  const { user, reloadOrganization, signOutLocal } = useAuthContext()

  const form = useForm({
    resolver: zodResolver(completeOrganizationSchema),
    defaultValues: completeOrganizationDefaults,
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
      await setupOrganizationRequest(payload)
      await reloadOrganization()
      toast.success('Organization ready — welcome!')
      navigate('/dashboard', { replace: true })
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
    <div className="flex min-h-svh flex-col justify-center bg-slate-50 px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-semibold text-slate-900">
          Set up your organization
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          You signed in with Google as{' '}
          <strong className="font-medium text-slate-800">{user?.email}</strong>.
          Add your organization details to use the dashboard.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <Label htmlFor="name">Organization name</Label>
            <Input
              id="name"
              error={errors.name?.message}
              {...register('name')}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <Label htmlFor="country_code">Code</Label>
              <Controller
                control={control}
                name="country_code"
                render={({ field }) => (
                  <Select
                    id="country_code"
                    error={errors.country_code?.message}
                    {...field}
                  >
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
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea id="description" rows={3} {...register('description')} />
          </div>
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Create organization
          </Button>
        </form>

        <button
          type="button"
          className="mt-6 w-full text-center text-sm text-slate-500 hover:text-slate-700"
          onClick={() => {
            signOutLocal()
            navigate('/login', { replace: true })
          }}
        >
          Sign out and use a different account
        </button>
      </div>
    </div>
  )
}