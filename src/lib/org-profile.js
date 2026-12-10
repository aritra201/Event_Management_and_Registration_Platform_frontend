/** True when GET /organization/me failed because the user has no org yet (e.g. Google sign-in). */
export function isMissingOrganizationError(err) {
  const status = err?.response?.status
  const message = err?.response?.data?.message ?? ''
  return status === 404 && /organization not found/i.test(message)
}