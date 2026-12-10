/** @param {string | null | undefined} value */
export function emptyToNull(value) {
  if (value === undefined || value === null) return null
  if (typeof value === 'string' && value.trim() === '') return null
  return value
}

/** API accepts HH:mm or HH:mm:ss; native time input is HH:mm. */
export function toApiTime(value) {
  const v = emptyToNull(value)
  if (!v) return null
  if (/^\d{2}:\d{2}$/.test(v)) return `${v}:00`
  return v
}

/** Strip seconds for &lt;input type="time"&gt; */
export function toTimeInputValue(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':')
  if (!h || !m) return ''
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`
}