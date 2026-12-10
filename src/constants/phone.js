export const DEFAULT_COUNTRY_CODE = '+91'

/** @param {string} fieldKey */
export function phoneCountryCodeFieldKey(fieldKey) {
  return `${fieldKey}_country_code`
}

/** @param {{ validation?: { with_country_code?: boolean } }} field */
export function phoneFieldUsesCountryCode(field) {
  return field.validation?.with_country_code !== false
}

export const COUNTRY_CODE_OPTIONS = [
  { value: '+91', label: 'India (+91)' },
  { value: '+1', label: 'US / Canada (+1)' },
  { value: '+44', label: 'UK (+44)' },
  { value: '+61', label: 'Australia (+61)' },
  { value: '+971', label: 'UAE (+971)' },
  { value: '+65', label: 'Singapore (+65)' },
]