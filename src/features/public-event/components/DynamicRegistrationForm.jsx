import { Controller } from 'react-hook-form'

import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import {
  COUNTRY_CODE_OPTIONS,
  phoneCountryCodeFieldKey,
  phoneFieldUsesCountryCode,
} from '@/constants/phone'

/**
 * @param {{
 *   fields: Array<Record<string, unknown>>
 *   register: import('react-hook-form').UseFormRegister<Record<string, unknown>>
 *   control: import('react-hook-form').Control<Record<string, unknown>>
 *   errors: import('react-hook-form').FieldErrors<Record<string, unknown>>
 * }} props
 */
export function DynamicRegistrationForm({ fields, register, control, errors }) {
  const sorted = [...fields].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  )

  return (
    <div className="mt-6 space-y-4">
      {sorted.map((field) => (
        <div key={field.id} id={fieldId(field.field_key)}>
          <RenderField
            field={field}
            register={register}
            control={control}
            errors={errors}
          />
        </div>
      ))}
    </div>
  )
}

function fieldId(key) {
  return `field-${key}`
}

/**
 * @param {{
 *   field: Record<string, unknown>
 *   register: import('react-hook-form').UseFormRegister<Record<string, unknown>>
 *   control: import('react-hook-form').Control<Record<string, unknown>>
 *   errors: import('react-hook-form').FieldErrors<Record<string, unknown>>
 * }} props
 */
function RenderField({ field, register, control, errors }) {
  const key = field.field_key
  const label = `${field.label}${field.is_required ? ' *' : ''}`
  const err = errors[key]?.message
  const type = field.type
  const options = field.options || []

  if (type === 'phone') {
    const usesCc = phoneFieldUsesCountryCode(field)
    const ccKey = phoneCountryCodeFieldKey(key)
    const ccErr = errors[ccKey]?.message
    return (
      <div>
        <Label htmlFor={fieldId(key)}>{label}</Label>
        <div className="mt-1 grid gap-2 sm:grid-cols-[minmax(8rem,10rem)_1fr]">
          {usesCc ? (
            <Select
              id={fieldId(ccKey)}
              error={ccErr}
              {...register(ccKey)}
            >
              {COUNTRY_CODE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          ) : null}
          <Input
            id={fieldId(key)}
            type="tel"
            inputMode="numeric"
            placeholder={field.placeholder || 'Digits only'}
            error={err}
            {...register(key)}
          />
        </div>
      </div>
    )
  }

  if (type === 'textarea') {
    return (
      <div>
        <Label htmlFor={fieldId(key)}>{label}</Label>
        <Textarea
          id={fieldId(key)}
          className="mt-1"
          rows={4}
          placeholder={field.placeholder || ''}
          error={err}
          {...register(key)}
        />
      </div>
    )
  }

  if (type === 'dropdown') {
    return (
      <div>
        <Label htmlFor={fieldId(key)}>{label}</Label>
        <Select id={fieldId(key)} className="mt-1" error={err} {...register(key)}>
          <option value="">{field.placeholder || 'Select…'}</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </Select>
      </div>
    )
  }

  if (type === 'radio') {
    return (
      <fieldset>
        <legend className="text-sm font-medium text-slate-800">{label}</legend>
        <div className="mt-2 space-y-2">
          {options.map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm">
              <input type="radio" value={o} {...register(key)} />
              {o}
            </label>
          ))}
        </div>
        {err ? (
          <p className="mt-1 text-xs text-red-600" role="alert">
            {err}
          </p>
        ) : null}
      </fieldset>
    )
  }

  if (type === 'checkbox') {
    return (
      <Controller
        name={key}
        control={control}
        render={({ field: f }) => {
          const selected = Array.isArray(f.value) ? f.value : []
          return (
            <fieldset>
              <legend className="text-sm font-medium text-slate-800">{label}</legend>
              <div className="mt-2 space-y-2">
                {options.map((o) => {
                  const checked = selected.includes(o)
                  return (
                    <label key={o} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const next = checked
                            ? selected.filter((x) => x !== o)
                            : [...selected, o]
                          f.onChange(next)
                        }}
                      />
                      {o}
                    </label>
                  )
                })}
              </div>
              {err ? (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {err}
                </p>
              ) : null}
            </fieldset>
          )
        }}
      />
    )
  }

  const inputType =
    type === 'email'
      ? 'email'
      : type === 'number'
        ? 'number'
        : type === 'date'
          ? 'date'
          : 'text'

  const v = field.validation || {}

  return (
    <div>
      <Label htmlFor={fieldId(key)}>{label}</Label>
      <Input
        id={fieldId(key)}
        className="mt-1"
        type={type === 'phone' ? 'tel' : inputType}
        placeholder={field.placeholder || ''}
        error={err}
        min={type === 'number' && v.min != null ? v.min : undefined}
        max={type === 'number' && v.max != null ? v.max : undefined}
        minLength={v.minLength}
        maxLength={v.maxLength}
        {...register(key)}
      />
    </div>
  )
}