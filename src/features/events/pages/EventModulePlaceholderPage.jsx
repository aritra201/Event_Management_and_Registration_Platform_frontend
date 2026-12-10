import { useOutletContext } from 'react-router-dom'

/** @param {{ title: string, moduleLabel: string }} props */
export function EventModulePlaceholderPage({ title, moduleLabel }) {
  const { event } = useOutletContext()

  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">
        {moduleLabel} for <strong>{event.name}</strong> is planned in the next
        implementation step.
      </p>
    </div>
  )
}