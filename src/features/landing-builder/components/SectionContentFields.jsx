import { Plus, Trash2 } from 'lucide-react'

import { ImageUploader } from '@/components/ImageUploader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { defaultSectionContent } from '@/features/landing-builder/constants/sectionDefaults'

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  )
}

/**
 * @param {{
 *   type: string
 *   content: Record<string, unknown>
 *   onChange: (c: Record<string, unknown>) => void
 * }} props
 */
export function SectionContentFields({ type, content, onChange }) {
  const c = content || {}

  function patch(partial) {
    onChange({ ...c, ...partial })
  }

  function updateItem(listKey, index, partial) {
    const items = [...(c[listKey] || [])]
    items[index] = { ...items[index], ...partial }
    patch({ [listKey]: items })
  }

  function addItem(listKey) {
    const defaults = defaultSectionContent(type)
    const template = defaults.items?.[0] || {}
    patch({ [listKey]: [...(c[listKey] || []), { ...template }] })
  }

  function removeItem(listKey, index) {
    const items = [...(c[listKey] || [])]
    items.splice(index, 1)
    patch({ [listKey]: items })
  }

  if (type === 'about') {
    return (
      <div className="space-y-4">
        <Field label="About text">
          <Textarea
            rows={6}
            value={c.html || ''}
            onChange={(e) => patch({ html: e.target.value })}
            placeholder="Plain text; line breaks are preserved on the public page."
          />
        </Field>
        <ImageUploader
          label="Side image"
          value={c.image_url}
          onChange={(url) => patch({ image_url: url })}
          folder="events"
        />
      </div>
    )
  }

  if (type === 'schedule') {
    const items = c.items || []
    return (
      <RepeatableList
        items={items}
        onAdd={() => addItem('items')}
        addLabel="Add session"
        renderItem={(item, i) => (
          <div key={i} className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Session {i + 1}</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeItem('items', i)}
                disabled={items.length <= 1}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Date">
                <Input
                  value={item.date || ''}
                  onChange={(e) => updateItem('items', i, { date: e.target.value })}
                />
              </Field>
              <Field label="Time">
                <Input
                  value={item.time || ''}
                  onChange={(e) => updateItem('items', i, { time: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Title">
              <Input
                value={item.title || ''}
                onChange={(e) => updateItem('items', i, { title: e.target.value })}
              />
            </Field>
            <Field label="Description">
              <Textarea
                rows={2}
                value={item.description || ''}
                onChange={(e) =>
                  updateItem('items', i, { description: e.target.value })
                }
              />
            </Field>
          </div>
        )}
      />
    )
  }

  if (type === 'speakers') {
    const items = c.items || []
    return (
      <RepeatableList
        items={items}
        onAdd={() => addItem('items')}
        addLabel="Add speaker"
        renderItem={(item, i) => (
          <div key={i} className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Speaker {i + 1}</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeItem('items', i)}
                disabled={items.length <= 1}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <ImageUploader
              label="Photo"
              value={item.photo_url}
              onChange={(url) => updateItem('items', i, { photo_url: url })}
              folder="events"
              aspect="square"
            />
            <Field label="Name">
              <Input
                value={item.name || ''}
                onChange={(e) => updateItem('items', i, { name: e.target.value })}
              />
            </Field>
            <Field label="Role">
              <Input
                value={item.role || ''}
                onChange={(e) => updateItem('items', i, { role: e.target.value })}
              />
            </Field>
            <Field label="Bio">
              <Textarea
                rows={3}
                value={item.bio || ''}
                onChange={(e) => updateItem('items', i, { bio: e.target.value })}
              />
            </Field>
          </div>
        )}
      />
    )
  }

  if (type === 'sponsors') {
    const items = c.items || []
    return (
      <RepeatableList
        items={items}
        onAdd={() => addItem('items')}
        addLabel="Add sponsor"
        renderItem={(item, i) => (
          <div key={i} className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Sponsor {i + 1}</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeItem('items', i)}
                disabled={items.length <= 1}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <Field label="Name">
              <Input
                value={item.name || ''}
                onChange={(e) => updateItem('items', i, { name: e.target.value })}
              />
            </Field>
            <ImageUploader
              label="Logo"
              value={item.logo_url}
              onChange={(url) => updateItem('items', i, { logo_url: url })}
              folder="events"
              aspect="square"
            />
            <Field label="Website">
              <Input
                value={item.website || ''}
                onChange={(e) => updateItem('items', i, { website: e.target.value })}
                placeholder="https://"
              />
            </Field>
          </div>
        )}
      />
    )
  }

  if (type === 'venue') {
    return (
      <div className="space-y-4">
        <Field label="Address">
          <Textarea
            rows={2}
            value={c.address || ''}
            onChange={(e) => patch({ address: e.target.value })}
          />
        </Field>
        <Field label="Map link">
          <Input
            value={c.map_link || ''}
            onChange={(e) => patch({ map_link: e.target.value })}
            placeholder="https://maps.google.com/..."
          />
        </Field>
        <Field label="Directions">
          <Textarea
            rows={3}
            value={c.directions || ''}
            onChange={(e) => patch({ directions: e.target.value })}
          />
        </Field>
      </div>
    )
  }

  if (type === 'faqs') {
    const items = c.items || []
    return (
      <RepeatableList
        items={items}
        onAdd={() => addItem('items')}
        addLabel="Add FAQ"
        renderItem={(item, i) => (
          <div key={i} className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">FAQ {i + 1}</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeItem('items', i)}
                disabled={items.length <= 1}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <Field label="Question">
              <Input
                value={item.question || ''}
                onChange={(e) => updateItem('items', i, { question: e.target.value })}
              />
            </Field>
            <Field label="Answer">
              <Textarea
                rows={3}
                value={item.answer || ''}
                onChange={(e) => updateItem('items', i, { answer: e.target.value })}
              />
            </Field>
          </div>
        )}
      />
    )
  }

  if (type === 'contact') {
    const socials = c.socials || {}
    return (
      <div className="space-y-4">
        <Field label="Email">
          <Input
            type="email"
            value={c.email || ''}
            onChange={(e) => patch({ email: e.target.value })}
          />
        </Field>
        <Field label="Phone">
          <Input
            value={c.phone || ''}
            onChange={(e) => patch({ phone: e.target.value })}
          />
        </Field>
        <Field label="Website">
          <Input
            value={c.website || ''}
            onChange={(e) => patch({ website: e.target.value })}
          />
        </Field>
        <Field label="Twitter / X">
          <Input
            value={socials.twitter || ''}
            onChange={(e) =>
              patch({ socials: { ...socials, twitter: e.target.value } })
            }
          />
        </Field>
        <Field label="Instagram">
          <Input
            value={socials.instagram || ''}
            onChange={(e) =>
              patch({ socials: { ...socials, instagram: e.target.value } })
            }
          />
        </Field>
      </div>
    )
  }

  if (type === 'custom') {
    return (
      <Field label="Content">
        <Textarea
          rows={6}
          value={c.html || ''}
          onChange={(e) => patch({ html: e.target.value })}
          placeholder="Plain text; line breaks are preserved on the public page."
        />
      </Field>
    )
  }

  return <p className="text-sm text-slate-600">Unsupported section type.</p>
}

/**
 * @param {{
 *   items: unknown[]
 *   onAdd: () => void
 *   addLabel: string
 *   renderItem: (item: Record<string, unknown>, index: number) => import('react').ReactNode
 * }} props
 */
function RepeatableList({ items, onAdd, addLabel, renderItem }) {
  return (
    <div className="space-y-3">
      {(items.length ? items : [{}]).map((item, i) => renderItem(item, i))}
      <Button type="button" variant="secondary" size="sm" onClick={onAdd}>
        <Plus className="size-4" />
        {addLabel}
      </Button>
    </div>
  )
}