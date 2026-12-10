import { phoneCountryCodeFieldKey } from '@/constants/phone'

/**
 * @param {Record<string, unknown>} answers
 * @param {Array<Record<string, unknown>>} fields
 */
export function formatAnswerRows(answers, fields) {
  if (!answers || typeof answers !== 'object') return []

  const byKey = Object.fromEntries(fields.map((f) => [f.field_key, f]))
  const keys = new Set(Object.keys(answers))

  for (const field of fields) {
    keys.add(field.field_key)
    if (field.type === 'phone') {
      keys.add(phoneCountryCodeFieldKey(field.field_key))
    }
  }

  const rows = []
  const consumed = new Set()

  for (const field of [...fields].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  )) {
    const key = field.field_key
    if (consumed.has(key)) continue
    consumed.add(key)

    if (field.type === 'phone') {
      const ccKey = phoneCountryCodeFieldKey(key)
      consumed.add(ccKey)
      const phone = answers[key]
      const cc = answers[ccKey]
      const display =
        phone || cc
          ? [cc, phone].filter(Boolean).join(' ').trim()
          : formatValue(answers[key])
      rows.push({ label: field.label, value: display || '—' })
      continue
    }

    rows.push({
      label: field.label || key,
      value: formatValue(answers[key]),
    })
  }

  for (const key of keys) {
    if (consumed.has(key)) continue
    if (key.endsWith('_country_code')) continue
    const field = byKey[key]
    rows.push({
      label: field?.label || key,
      value: formatValue(answers[key]),
    })
  }

  return rows
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') return '—'
  if (Array.isArray(value)) return value.join(', ')
  return String(value)
}