import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { useAuthContext } from '@/app/AuthProvider'
import { ImageUploader } from '@/components/ImageUploader'
import { PageSpinner } from '@/components/PageSpinner'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { COUNTRY_CODE_OPTIONS } from '@/constants/phone'
import { changePasswordRequest } from '@/features/auth/api'
import {
  fetchOrganizationMe,
  updateOrganizationRequest,
} from '@/features/organization/api'
import {
  changePasswordDefaults,
  changePasswordSchema,
  organizationProfileSchema,
  profileDefaults,
} from '@/features/profile/schemas'
import { emptyToNull } from '@/lib/event-payload'
import { getApiMessage, getFieldErrors } from '@/lib/errors'

export function ProfilePage() {
  const { reloadOrganization, user } = useAuthContext()
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['organization', 'me'],
    queryFn: fetchOrganizationMe,
  })

  const org = data?.organization

  const profileForm = useForm({
    resolver: zodResolver(organizationProfileSchema),
    defaultValues: profileDefaults(null),
  })

  const passwordForm = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: changePasswordDefaults,
  })

  useEffect(() => {
    if (org) profileForm.reset(profileDefaults(org))
  }, [org, profileForm])

  async function saveProfile(values) {
    try {
      const payload = {
        name: values.name.trim(),
        description: emptyToNull(values.description),
        country_code: values.country_code,
        phone: values.phone.trim(),
        logo_url: emptyToNull(values.logo_url),
      }
      const updated = await updateOrganizationRequest(payload)
      queryClient.setQueryData(['organization', 'me'], updated)
      await reloadOrganization()
      toast.success('Organization profile updated')
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      for (const [name, msg] of Object.entries(fieldErrors)) {
        profileForm.setError(name, { message: msg })
      }
      if (!Object.keys(fieldErrors).length) {
        toast.error(getApiMessage(err))
      }
    }
  }

  async function savePassword(values) {
    try {
      const res = await changePasswordRequest(values)
      toast.success(res.message ?? 'Password changed')
      passwordForm.reset(changePasswordDefaults)
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      for (const [name, msg] of Object.entries(fieldErrors)) {
        passwordForm.setError(name, { message: msg })
      }
      if (!Object.keys(fieldErrors).length) {
        toast.error(getApiMessage(err))
      }
    }
  }

  if (isLoading) return <PageSpinner label="Loading profile…" />
  if (isError || !org) {
    return (
      <p className="text-sm text-red-600">Could not load your organization profile.</p>
    )
  }

  const {
    register: regProfile,
    control: controlProfile,
    handleSubmit: submitProfile,
    watch: watchProfile,
    setValue: setProfileValue,
    formState: { errors: profileErrors, isSubmitting: profileSubmitting },
  } = profileForm

  const {
    register: regPw,
    handleSubmit: submitPw,
    formState: { errors: pwErrors, isSubmitting: pwSubmitting },
  } = passwordForm

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Organization profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Signed in as <strong>{user?.email}</strong>
        </p>
      </div>

      <form
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={submitProfile(saveProfile)}
        noValidate
      >
        <h2 className="text-lg font-semibold text-slate-900">Organization details</h2>

        <ImageUploader
          label="Logo"
          folder="organization"
          aspect="square"
          value={watchProfile('logo_url') || null}
          onChange={(url) =>
            setProfileValue('logo_url', url ?? '', { shouldDirty: true })
          }
        />

        <div>
          <Label htmlFor="name">Organization name</Label>
          <Input
            id="name"
            error={profileErrors.name?.message}
            {...regProfile('name')}
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={4} {...regProfile('description')} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-1">
            <Label htmlFor="country_code">Country code</Label>
            <Controller
              control={controlProfile}
              name="country_code"
              render={({ field }) => (
                <Select
                  id="country_code"
                  error={profileErrors.country_code?.message}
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
              error={profileErrors.phone?.message}
              {...regProfile('phone')}
            />
          </div>
        </div>

        <Button type="submit" loading={profileSubmitting}>
          Save organization
        </Button>
      </form>

      <form
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={submitPw(savePassword)}
        noValidate
      >
        <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
        <p className="text-sm text-slate-600">
          Use at least 6 characters. Google-only accounts need to set a password via
          forgot-password first.
        </p>

        <div>
          <Label htmlFor="current_password">Current password</Label>
          <PasswordInput
            id="current_password"
            autoComplete="current-password"
            error={pwErrors.current_password?.message}
            {...regPw('current_password')}
          />
        </div>
        <div>
          <Label htmlFor="new_password">New password</Label>
          <PasswordInput
            id="new_password"
            autoComplete="new-password"
            error={pwErrors.new_password?.message}
            {...regPw('new_password')}
          />
        </div>
        <div>
          <Label htmlFor="confirm_password">Confirm new password</Label>
          <PasswordInput
            id="confirm_password"
            autoComplete="new-password"
            error={pwErrors.confirm_password?.message}
            {...regPw('confirm_password')}
          />
        </div>

        <Button type="submit" loading={pwSubmitting}>
          Update password
        </Button>
      </form>
    </div>
  )
}