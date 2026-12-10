import { Link, useParams } from 'react-router-dom'

import { cn } from '@/lib/cn'

const STEPS = [
  { step: 1, label: 'Basics', path: (id) => (id ? `/events/${id}/edit?step=1` : '/events/new') },
  { step: 2, label: 'Details & media', path: (id) => `/events/${id}/edit` },
  { step: 3, label: 'Landing page', path: (id) => `/events/${id}/landing` },
  { step: 4, label: 'Registration form', path: (id) => `/events/${id}/form` },
  { step: 5, label: 'Tickets', path: (id) => `/events/${id}/tickets` },
  { step: 6, label: 'Review', path: (id) => `/events/${id}` },
]

/** @param {{ currentStep: number }} props */
export function EventWizardSteps({ currentStep }) {
  const { eventId } = useParams()
  const id = eventId ?? null

  return (
    <ol className="mb-8 flex flex-wrap gap-2">
      {STEPS.map(({ step, label, path }) => {
        const href = id ? path(id) : step === 1 ? '/events/new' : '#'
        const disabled = !id && step > 1
        const active = step === currentStep
        const done = step < currentStep

        const inner = (
          <span
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset',
              active && 'bg-indigo-600 text-white ring-indigo-600',
              !active && done && 'bg-indigo-50 text-indigo-800 ring-indigo-200',
              !active && !done && 'bg-white text-slate-600 ring-slate-200',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <span
              className={cn(
                'flex size-5 items-center justify-center rounded-full text-[10px]',
                active ? 'bg-white/20' : 'bg-slate-100',
              )}
            >
              {step}
            </span>
            {label}
          </span>
        )

        if (disabled || href === '#') {
          return (
            <li key={step} aria-current={active ? 'step' : undefined}>
              {inner}
            </li>
          )
        }

        return (
          <li key={step} aria-current={active ? 'step' : undefined}>
            <Link to={href}>{inner}</Link>
          </li>
        )
      })}
    </ol>
  )
}