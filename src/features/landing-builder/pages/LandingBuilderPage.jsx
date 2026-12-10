import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { toast } from 'sonner'

import { ImageUploader } from '@/components/ImageUploader'
import { PageSpinner } from '@/components/PageSpinner'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { EVENT_STATUS, SECTION_TYPES, TEMPLATES } from '@/constants/api'
import { EventWizardSteps } from '@/features/events/components/EventWizardSteps'
import { useFormFields } from '@/features/form-builder/hooks'
import { SectionEditor } from '@/features/landing-builder/components/SectionEditor'
import { mergePreviewData } from '@/features/landing-builder/lib/mergePreviewData'
import {
  DEFAULT_THEME,
  SECTION_TYPE_LABELS,
  THEME_FONTS,
  defaultSectionContent,
} from '@/features/landing-builder/constants/sectionDefaults'
import {
  useEventPreview,
  useLandingMutations,
  useLandingPage,
} from '@/features/landing-builder/hooks'
import { LandingPageRenderer } from '@/features/landing-builder/renderer/LandingPageRenderer'
import { cn } from '@/lib/cn'
import { getApiMessage } from '@/lib/errors'

const HEX = /^#[0-9A-Fa-f]{6}$/

function normalizeTheme(theme) {
  return { ...DEFAULT_THEME, ...(theme || {}) }
}

/** @param {string} hex */
function isHex(hex) {
  return HEX.test(hex || '')
}

export function LandingBuilderPage() {
  const { event } = useOutletContext()
  const eventId = event.id

  const { data: landing, isLoading } = useLandingPage(eventId)
  const {
    data: previewPayload,
    isLoading: previewLoading,
    isError: previewError,
    error: previewQueryError,
    refetch: refetchPreview,
  } = useEventPreview(eventId)
  const { data: formFields = [] } = useFormFields(eventId)
  const mutations = useLandingMutations(eventId)

  const [pageForm, setPageForm] = useState(null)
  const [pageStatus, setPageStatus] = useState('')
  const [selectedSectionId, setSelectedSectionId] = useState(null)
  const [mobileTab, setMobileTab] = useState('editor')
  const [addTypeOpen, setAddTypeOpen] = useState(false)

  useEffect(() => {
    if (!landing) return
    setPageForm({
      template: landing.template || 'classic',
      heading: landing.heading?.trim() || event.name || '',
      subheading: landing.subheading || '',
      cta_text: landing.cta_text || '',
      hero_image_url: landing.hero_image_url || null,
      highlights: [...(landing.highlights || [])],
      theme: normalizeTheme(landing.theme),
      seo_title: landing.seo_title || '',
      seo_description: landing.seo_description || '',
    })
  }, [landing, event.name])

  const sections = useMemo(() => {
    if (!landing?.sections) return []
    return [...landing.sections].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
  }, [landing?.sections])

  const selectedSection = sections.find((s) => s.id === selectedSectionId) ?? null

  const previewData = useMemo(
    () =>
      mergePreviewData({
        previewPayload,
        event,
        landing,
        pageForm,
        formFields,
      }),
    [previewPayload, event, landing, pageForm, formFields],
  )

  async function savePageSettings() {
    if (!pageForm) return
    const theme = { ...pageForm.theme }
    if (!isHex(theme.primary) || !isHex(theme.background) || !isHex(theme.text)) {
      toast.error('Theme colors must be valid 6-digit hex values (#RRGGBB)')
      return
    }
    if (!THEME_FONTS.includes(theme.font)) {
      toast.error('Pick a theme font from the list')
      return
    }
    const highlights = pageForm.highlights
      .map((h) => h.trim())
      .filter(Boolean)
      .slice(0, 10)
    if (pageForm.highlights.some((h) => h.trim().length > 120)) {
      toast.error('Each highlight must be 120 characters or less')
      return
    }

    setPageStatus('Saving…')
    try {
      const heading = pageForm.heading.trim() || event.name || null
      await mutations.updatePage.mutateAsync({
        template: pageForm.template,
        heading,
        subheading: pageForm.subheading.trim() || null,
        cta_text: pageForm.cta_text.trim() || null,
        hero_image_url: pageForm.hero_image_url,
        highlights,
        theme,
        seo_title: pageForm.seo_title.trim() || null,
        seo_description: pageForm.seo_description.trim() || null,
      })
      setPageStatus('Saved')
      toast.success('Landing page updated')
    } catch (err) {
      setPageStatus('')
      toast.error(getApiMessage(err))
    }
  }

  function updateHighlight(index, value) {
    setPageForm((f) => {
      if (!f) return f
      const next = [...f.highlights]
      next[index] = value
      return { ...f, highlights: next }
    })
    setPageStatus('')
  }

  function addHighlight() {
    setPageForm((f) => {
      if (!f || f.highlights.length >= 10) return f
      return { ...f, highlights: [...f.highlights, ''] }
    })
    setPageStatus('')
  }

  function removeHighlight(index) {
    setPageForm((f) => {
      if (!f) return f
      const next = f.highlights.filter((_, i) => i !== index)
      return { ...f, highlights: next }
    })
    setPageStatus('')
  }

  async function moveSection(index, direction) {
    const next = [...sections]
    const swap = index + direction
    if (swap < 0 || swap >= next.length) return
    ;[next[index], next[swap]] = [next[swap], next[index]]
    const orderedIds = next.map((s) => s.id)
    try {
      await mutations.reorder.mutateAsync(orderedIds)
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function toggleVisible(section) {
    try {
      await mutations.updateSection.mutateAsync({
        sectionId: section.id,
        body: { is_visible: section.is_visible === false },
      })
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleAddSection(type) {
    setAddTypeOpen(false)
    try {
      const beforeIds = new Set(sections.map((s) => s.id))
      const data = await mutations.addSection.mutateAsync({
        type,
        title: SECTION_TYPE_LABELS[type] || type,
        content: defaultSectionContent(type),
        is_visible: true,
      })
      const created = (data?.sections || []).find((s) => !beforeIds.has(s.id))
      if (created) setSelectedSectionId(created.id)
      toast.success('Section added')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleDeleteSection(section) {
    if (!window.confirm(`Delete "${section.title || section.type}" section?`)) return
    try {
      await mutations.removeSection.mutateAsync(section.id)
      if (selectedSectionId === section.id) setSelectedSectionId(null)
      toast.success('Section removed')
    } catch (err) {
      toast.error(getApiMessage(err))
    }
  }

  async function handleSectionSave(sectionId, body) {
    try {
      await mutations.updateSection.mutateAsync({ sectionId, body })
      toast.success('Section saved')
    } catch (err) {
      toast.error(getApiMessage(err))
      throw err
    }
  }

  if (isLoading || !pageForm) return <PageSpinner />

  const editorPane = (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">Page settings</h2>
          {pageStatus ? (
            <span className="text-xs text-slate-500">{pageStatus}</span>
          ) : null}
        </div>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Template</Label>
            <Select
              value={pageForm.template}
              onChange={(e) => {
                setPageForm({ ...pageForm, template: e.target.value })
                setPageStatus('')
              }}
            >
              {TEMPLATES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Heading</Label>
            <p className="text-xs text-slate-500">
              Required to publish. If left empty when saving, we use the event name (
              {event.name}).
            </p>
            <Input
              value={pageForm.heading}
              onChange={(e) => {
                setPageForm({ ...pageForm, heading: e.target.value })
                setPageStatus('')
              }}
              placeholder={event.name}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Subheading</Label>
            <Textarea
              rows={2}
              value={pageForm.subheading}
              onChange={(e) => {
                setPageForm({ ...pageForm, subheading: e.target.value })
                setPageStatus('')
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label>CTA button text</Label>
            <Input
              value={pageForm.cta_text}
              onChange={(e) => {
                setPageForm({ ...pageForm, cta_text: e.target.value })
                setPageStatus('')
              }}
              placeholder="Register Now"
            />
          </div>
          <ImageUploader
            label="Hero image"
            value={pageForm.hero_image_url}
            onChange={(url) => {
              setPageForm({ ...pageForm, hero_image_url: url })
              setPageStatus('')
            }}
            folder="events"
          />
          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label>Highlights (max 10)</Label>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={addHighlight}
                disabled={pageForm.highlights.length >= 10}
              >
                <Plus className="size-4" />
                Add
              </Button>
            </div>
            <ul className="space-y-2">
              {pageForm.highlights.map((h, i) => (
                <li key={i} className="flex gap-2">
                  <Input
                    value={h}
                    maxLength={120}
                    onChange={(e) => updateHighlight(i, e.target.value)}
                    placeholder="Short highlight"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeHighlight(i)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
          <p className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            SEO (optional)
          </p>
          <div className="space-y-1.5">
            <Label>SEO title</Label>
            <Input
              value={pageForm.seo_title}
              onChange={(e) => {
                setPageForm({ ...pageForm, seo_title: e.target.value })
                setPageStatus('')
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label>SEO description</Label>
            <Textarea
              rows={2}
              value={pageForm.seo_description}
              onChange={(e) => {
                setPageForm({ ...pageForm, seo_description: e.target.value })
                setPageStatus('')
              }}
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="button" onClick={savePageSettings} disabled={mutations.updatePage.isPending}>
              Save page settings
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-900">Theme</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(['primary', 'background', 'text']).map((key) => (
            <div key={key} className="space-y-1.5">
              <Label>{key.charAt(0).toUpperCase() + key.slice(1)} color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  className="size-10 cursor-pointer rounded border border-slate-200"
                  value={pageForm.theme[key]}
                  onChange={(e) => {
                    setPageForm({
                      ...pageForm,
                      theme: { ...pageForm.theme, [key]: e.target.value },
                    })
                    setPageStatus('')
                  }}
                />
                <Input
                  value={pageForm.theme[key]}
                  onChange={(e) => {
                    setPageForm({
                      ...pageForm,
                      theme: { ...pageForm.theme, [key]: e.target.value },
                    })
                    setPageStatus('')
                  }}
                />
              </div>
            </div>
          ))}
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Font</Label>
            <Select
              value={pageForm.theme.font}
              onChange={(e) => {
                setPageForm({
                  ...pageForm,
                  theme: { ...pageForm.theme, font: e.target.value },
                })
                setPageStatus('')
              }}
            >
              {THEME_FONTS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Button corner radius</Label>
            <Input
              value={pageForm.theme.buttonRadius}
              onChange={(e) => {
                setPageForm({
                  ...pageForm,
                  theme: { ...pageForm.theme, buttonRadius: e.target.value },
                })
                setPageStatus('')
              }}
              placeholder="8px"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={savePageSettings}
            disabled={mutations.updatePage.isPending}
          >
            Save theme
          </Button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">Sections</h2>
          <div className="relative">
            <Button type="button" size="sm" onClick={() => setAddTypeOpen((v) => !v)}>
              <Plus className="size-4" />
              Add section
            </Button>
            {addTypeOpen ? (
              <ul className="absolute right-0 z-10 mt-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                {SECTION_TYPES.map((type) => (
                  <li key={type}>
                    <button
                      type="button"
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                      onClick={() => handleAddSection(type)}
                    >
                      {SECTION_TYPE_LABELS[type]}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        {sections.length === 0 ? (
          <p className="text-sm text-slate-600">No sections yet. Add one to get started.</p>
        ) : (
          <ul className="space-y-2">
            {sections.map((section, index) => {
              const typeLabel = SECTION_TYPE_LABELS[section.type] || section.type
              const rowTitle = section.title || typeLabel
              const visible = section.is_visible !== false
              return (
                <li
                  key={section.id}
                  className={cn(
                    'flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 p-2',
                    selectedSectionId === section.id && 'ring-2 ring-indigo-400',
                  )}
                >
                  <div className="flex shrink-0 flex-col">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-1"
                      disabled={index === 0}
                      onClick={() => moveSection(index, -1)}
                    >
                      <ChevronUp className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-1"
                      disabled={index === sections.length - 1}
                      onClick={() => moveSection(index, 1)}
                    >
                      <ChevronDown className="size-4" />
                    </Button>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{rowTitle}</p>
                    <p className="text-xs text-slate-500">{typeLabel}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    title={visible ? 'Hide section' : 'Show section'}
                    onClick={() => toggleVisible(section)}
                  >
                    {visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedSectionId(section.id)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteSection(section)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              )
            })}
          </ul>
        )}

        {selectedSection ? (
          <div className="mt-4">
            <SectionEditor
              key={selectedSection.id}
              section={selectedSection}
              saving={mutations.updateSection.isPending}
              onSave={(body) => handleSectionSave(selectedSection.id, body)}
            />
          </div>
        ) : null}
      </section>
    </div>
  )

  const previewPane = (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Live preview</h2>
        {event.status === EVENT_STATUS.PUBLISHED ||
        event.status === EVENT_STATUS.CLOSED ? (
          <a
            href={`/event/${event.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
          >
            Open public page
            <ExternalLink className="size-3.5" />
          </a>
        ) : (
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
            onClick={() =>
              window.open(
                `/events/${eventId}/preview`,
                '_blank',
                'noopener,noreferrer',
              )
            }
          >
            Preview (publish to share /event URL)
            <ExternalLink className="size-3.5" />
          </button>
        )}
      </div>
      {!previewData ? (
        <PageSpinner label="Loading preview…" />
      ) : (
        <>
          {previewError ? (
            <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Live API preview failed ({getApiMessage(previewQueryError)}). Showing
              editor preview from saved landing data.
              <button
                type="button"
                className="ml-2 font-semibold text-amber-950 underline"
                onClick={() => refetchPreview()}
              >
                Retry
              </button>
            </p>
          ) : previewLoading ? (
            <p className="mb-2 text-xs text-slate-500">Refreshing preview…</p>
          ) : null}
          <LandingPageRenderer data={previewData} mode="preview" />
        </>
      )}
    </div>
  )

  return (
    <div>
      <EventWizardSteps currentStep={3} />
      <p className="mb-4 text-sm text-slate-600">
        Customize the public landing page attendees see before they register. Click{' '}
        <strong>Save page settings</strong> after changes (theme has its own save).
      </p>
      {!landing?.heading?.trim() ? (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          No landing heading is saved yet — publish requires one. Set the heading below (or
          leave it blank) and press <strong>Save page settings</strong> to store the event
          name as the heading.
        </p>
      ) : null}

      <div className="mb-4 flex gap-2 lg:hidden">
        <Button
          type="button"
          size="sm"
          variant={mobileTab === 'editor' ? 'primary' : 'outline'}
          onClick={() => setMobileTab('editor')}
        >
          Editor
        </Button>
        <Button
          type="button"
          size="sm"
          variant={mobileTab === 'preview' ? 'primary' : 'outline'}
          onClick={() => setMobileTab('preview')}
        >
          Preview
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className={cn(mobileTab !== 'editor' && 'hidden lg:block')}>{editorPane}</div>
        <div
          className={cn(
            'lg:sticky lg:top-4',
            mobileTab !== 'preview' && 'hidden lg:block',
          )}
        >
          {previewPane}
        </div>
      </div>
    </div>
  )
}