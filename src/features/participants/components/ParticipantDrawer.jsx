import { X } from 'lucide-react'
import { toast } from 'sonner'

import { PageSpinner } from '@/components/PageSpinner'
import { Button } from '@/components/ui/Button'
import { useFormFields } from '@/features/form-builder/hooks'
import { useCancelRegistration, useRegistration } from '@/features/participants/hooks'
import { formatAnswerRows } from '@/features/participants/utils/answerLabels'
import { REGISTRATION_STATUS } from '@/constants/api'
import { formatDateTime } from '@/lib/format'
import { getApiMessage } from '@/lib/errors'

/**
 * @param {{
 *   eventId: string | number
 *   registrationId: number | null
 *   onClose: () => void
 * }} props
 */
export function ParticipantDrawer({ eventId, registrationId, onClose }) {
  const open = registrationId != null
  const { data: reg, isLoading } = useRegistration(eventId, registrationId, open)
  const { data: fields = [] } = useFormFields(eventId)
  const cancel = useCancelRegistration(eventId)

  async function handleCancel() {
    if (!registrationId || !reg) return
    if (reg.status === REGISTRATION_STATUS.CANCELLED) return
    if (!window.confirm(`Cancel registration for ${reg.full_name}?`)) return
    try {
      await cancel.mutateAsync(registrationId)
      toast.success('Registration cancelled')
      onClose()
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  const answerRows = reg?.answers
    ? formatAnswerRows(reg.answers, fields)
    : []

  return (
    <>
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/40"
          aria-label="Close panel"
          onClick={onClose}
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md transform border-l border-slate-200 bg-white shadow-xl transition duration-200 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
        aria-hidden={!open}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Registration</h2>
              {reg?.registration_code ? (
                <p className="font-mono text-xs text-slate-500">{reg.registration_code}</p>
              ) : null}
            </div>
            <button
              type="button"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              onClick={onClose}
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {isLoading ? (
              <PageSpinner label="Loading…" />
            ) : reg ? (
              <div className="space-y-6">
                <dl className="space-y-3 text-sm">
                  <MetaRow label="Name">{reg.full_name}</MetaRow>
                  <MetaRow label="Email">{reg.email}</MetaRow>
                  <MetaRow label="Phone">
                    {[reg.country_code, reg.phone].filter(Boolean).join(' ') || '—'}
                  </MetaRow>
                  <MetaRow label="Ticket">
                    {reg.ticket_category?.name ?? '—'}
                  </MetaRow>
                  <MetaRow label="Status">
                    <span className="capitalize">{reg.status}</span>
                  </MetaRow>
                  <MetaRow label="Registered">
                    {formatDateTime(reg.created_at)}
                  </MetaRow>
                </dl>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Form answers</h3>
                  <dl className="mt-3 space-y-3 text-sm">
                    {answerRows.map((row) => (
                      <div key={row.label}>
                        <dt className="text-slate-500">{row.label}</dt>
                        <dd className="mt-0.5 whitespace-pre-wrap text-slate-900">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-600">Not found.</p>
            )}
          </div>

          {reg?.status === REGISTRATION_STATUS.CONFIRMED ? (
            <div className="border-t border-slate-200 p-4">
              <Button
                type="button"
                variant="danger"
                className="w-full"
                loading={cancel.isPending}
                onClick={handleCancel}
              >
                Cancel registration
              </Button>
            </div>
          ) : null}
        </div>
      </aside>
    </>
  )
}

function MetaRow({ label, children }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-slate-900">{children}</dd>
    </div>
  )
}