import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { SectionContentFields } from '@/features/landing-builder/components/SectionContentFields'
import { SECTION_TYPE_LABELS } from '@/features/landing-builder/constants/sectionDefaults'

/**
 * @param {{
 *   section: Record<string, unknown>
 *   onSave: (body: Record<string, unknown>) => Promise<void>
 *   saving?: boolean
 * }} props
 */
export function SectionEditor({ section, onSave, saving }) {
  const [title, setTitle] = useState(section.title || '')
  const [isVisible, setIsVisible] = useState(section.is_visible !== false)
  const [content, setContent] = useState(section.content || {})
  const [status, setStatus] = useState('')

  useEffect(() => {
    setTitle(section.title || '')
    setIsVisible(section.is_visible !== false)
    setContent(JSON.parse(JSON.stringify(section.content || {})))
    setStatus('')
  }, [section])

  async function handleSave() {
    setStatus('Saving…')
    try {
      await onSave({
        title: title.trim() || null,
        is_visible: isVisible,
        content,
      })
      setStatus('Saved')
    } catch {
      setStatus('')
    }
  }

  const type = section.type
  const typeLabel = SECTION_TYPE_LABELS[type] || type

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-900">
          Edit section: {typeLabel}
        </h3>
        {status ? (
          <span className="text-xs text-slate-600">{status}</span>
        ) : null}
      </div>

      <div className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="section-title">Section title (optional)</Label>
            <Input
              id="section-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shown above section content"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 pt-6 text-sm text-slate-700">
            <input
              type="checkbox"
              className="size-4 rounded border-slate-300"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            Visible on public page
          </label>
        </div>

        <SectionContentFields
          type={type}
          content={content}
          onChange={setContent}
        />

        <div className="flex justify-end">
          <Button type="button" onClick={handleSave} disabled={saving}>
            Save section
          </Button>
        </div>
      </div>
    </div>
  )
}