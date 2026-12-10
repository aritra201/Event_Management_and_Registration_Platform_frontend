import { X } from 'lucide-react'
import { useState } from 'react'

/** Dev-only banner when API returns OTP without SMTP. */
export function DevOtpBanner({ otp, label = 'Dev verification code' }) {
  const [open, setOpen] = useState(true)

  if (!import.meta.env.DEV || !otp || !open) return null

  return (
    <div className="mb-6 flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm text-amber-950">
      <div>
        <p className="font-medium">{label}</p>
        <p className="mt-1 font-mono text-lg tracking-widest">{otp}</p>
      </div>
      <button
        type="button"
        className="rounded p-1 text-amber-800 hover:bg-amber-100"
        onClick={() => setOpen(false)}
        aria-label="Dismiss"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}