import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { CHOICE_FIELD_TYPES } from '@/constants/api'
import { registrationFormFields } from '@/features/public-event/lib/registrationSchema'

/** @param {{ fields: Array<Record<string, unknown>> }} props */
export function RegistrationFormPreview({ fields }) {
  const sorted = [...registrationFormFields(fields)].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  )

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        Preview (read-only)
      </p>
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-500">No fields yet.</p>
      ) : (
        sorted.map((field) => (
          <PreviewField key={field.id} field={field} />
        ))
      )}
    </div>
  )
}

function PreviewField({ field }) {
  const label = `${field.label}${field.is_required ? ' *' : ''}`
  const type = field.type

  if (CHOICE_FIELD_TYPES.includes(type)) {
    if (type === 'dropdown') {
      return (
        <div>
          <Label>{label}</Label>
          <Select disabled className="mt-1 bg-white opacity-80">
            <option>{field.placeholder || 'Select…'}</option>
            {(field.options || []).map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        </div>
      )
    }
    return (
      <fieldset>
        <legend className="text-sm font-medium text-slate-700">{label}</legend>
        <div className="mt-2 space-y-1">
          {(field.options || []).map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm text-slate-600">
              <input type={type === 'checkbox' ? 'checkbox' : 'radio'} disabled />
              {o}
            </label>
          ))}
        </div>
      </fieldset>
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

  return (
    <div>
      <Label>{label}</Label>
      {type === 'textarea' ? (
        <textarea
          disabled
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm opacity-80"
          placeholder={field.placeholder || ''}
          rows={3}
        />
      ) : (
        <input
          disabled
          type={type === 'phone' ? 'tel' : inputType}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm opacity-80"
          placeholder={field.placeholder || ''}
        />
      )}
    </div>
  )
}