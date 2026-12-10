export function getApiMessage(err, fallback = 'Something went wrong') {
  if (!err?.response) return "Can't reach the server. Check your connection."
  return err.response.data?.message ?? fallback
}

/** @returns {Record<string, string>} */
export function getFieldErrors(err) {
  const e = err?.response?.data?.errors
  if (!e) return {}
  if (Array.isArray(e)) {
    return Object.fromEntries(e.map((x) => [x.path, x.msg]))
  }
  return e
}