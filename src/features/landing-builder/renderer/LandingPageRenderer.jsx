import { useEffect } from 'react'

import { RegistrationFormPreview } from '@/features/form-builder/components/RegistrationFormPreview'
import { SECTION_RENDERERS } from '@/features/landing-builder/renderer/SectionBlocks'
import { useThemeFont } from '@/features/landing-builder/hooks/useThemeFont'
import { DEFAULT_THEME } from '@/features/landing-builder/constants/sectionDefaults'
import { formatDate, formatTime } from '@/lib/format'
import { cn } from '@/lib/cn'

/**
 * @param {{
 *   data: Record<string, unknown>
 *   mode?: 'preview' | 'public'
 *   className?: string
 *   registrationContent?: import('react').ReactNode
 *   previewNote?: string
 * }} props
 */
export function LandingPageRenderer({
  data,
  mode = 'preview',
  className,
  registrationContent,
  previewNote,
}) {
  const event = data.event || {}
  const landing = data.landing_page || {}
  const theme = { ...DEFAULT_THEME, ...(landing.theme || {}) }
  const template = landing.template || 'classic'

  useThemeFont(theme.font)

  useEffect(() => {
    const title = landing.seo_title || landing.heading || event.name
    if (title && mode === 'public') document.title = title
  }, [landing.seo_title, landing.heading, event.name, mode])

  const heroImage = landing.hero_image_url || event.banner_url
  const sections = (landing.sections || [])
    .filter((s) => s.is_visible !== false)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))

  const vars = {
    '--lp-primary': theme.primary,
    '--lp-bg': theme.background,
    '--lp-text': theme.text,
    '--lp-radius': theme.buttonRadius || '8px',
    fontFamily: theme.font ? `${theme.font}, system-ui, sans-serif` : undefined,
    background: theme.background,
    color: theme.text,
  }

  return (
    <div className={cn(className)} style={vars}>
      <div className="min-h-[480px] overflow-hidden rounded-xl border border-slate-200 shadow-sm">
        <ClassicHero
          event={event}
          landing={landing}
          heroImage={heroImage}
          template={template}
        />

        <div className="space-y-12 px-6 py-10 md:px-10">
          {sections.map((section) => {
            const Block = SECTION_RENDERERS[section.type]
            if (!Block) return null
            return (
              <section key={section.id}>
                {section.title ? (
                  <h2
                    className="mb-4 text-2xl font-semibold"
                    style={{ color: 'var(--lp-primary)' }}
                  >
                    {section.title}
                  </h2>
                ) : null}
                <Block content={section.content} />
              </section>
            )
          })}

          <section id="register" className="scroll-mt-8 rounded-2xl border border-black/10 bg-white/60 p-6">
            <h2 className="mb-4 text-xl font-semibold" style={{ color: 'var(--lp-primary)' }}>
              Register
            </h2>
            {mode === 'preview' ? (
              <>
                <p className="mb-4 text-sm opacity-70">
                  {previewNote ??
                    `Registration preview (read-only in the builder)${
                      data.registration_state
                        ? ` — state: ${data.registration_state}`
                        : ''
                    }`}
                </p>
                <RegistrationFormPreview fields={data.form_fields || []} />
              </>
            ) : (
              registrationContent ?? (
                <p className="text-sm opacity-80">
                  Registration is not available.
                </p>
              )
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function ClassicHero({ event, landing, heroImage, template }) {
  const isModern = template === 'modern'

  return (
    <div
      className={cn(
        'relative overflow-hidden text-white',
        isModern ? 'grid md:grid-cols-2' : 'flex flex-col',
      )}
    >
      <div
        className={cn(
          'relative flex flex-col justify-end p-8 md:min-h-[320px] md:p-12',
          isModern ? '' : 'min-h-[280px]',
        )}
        style={{
          background: heroImage
            ? `linear-gradient(to top, rgba(0,0,0,.75), rgba(0,0,0,.2)), url(${heroImage}) center/cover`
            : 'linear-gradient(135deg, var(--lp-primary), #312e81)',
        }}
      >
        <p className="text-sm font-medium uppercase tracking-wider text-white/80">
          {event.category}
        </p>
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">
          {landing.heading || event.name}
        </h1>
        {landing.subheading ? (
          <p className="mt-3 max-w-xl text-lg text-white/90">{landing.subheading}</p>
        ) : null}
        <EventChips event={event} className="mt-4" />
        {landing.highlights?.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {landing.highlights.map((h) => (
              <li
                key={h}
                className="rounded-full bg-white/20 px-3 py-1 text-xs backdrop-blur"
              >
                {h}
              </li>
            ))}
          </ul>
        ) : null}
        <a
          href="#register"
          className="mt-6 inline-flex w-fit items-center justify-center px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          style={{
            background: 'var(--lp-primary)',
            borderRadius: 'var(--lp-radius)',
          }}
        >
          {landing.cta_text || 'Register Now'}
        </a>
      </div>
      {isModern && heroImage ? (
        <div
          className="min-h-[200px] bg-cover bg-center md:min-h-full"
          style={{ backgroundImage: `url(${heroImage})` }}
          aria-hidden
        />
      ) : null}
    </div>
  )
}

function EventChips({ event, className }) {
  const parts = []
  if (event.start_date) {
    parts.push(formatDate(event.start_date))
    if (event.start_time) parts.push(formatTime(event.start_time))
  }
  if (event.mode === 'online' && event.online_link) parts.push('Online')
  if (event.venue) parts.push(event.venue)
  if (!parts.length) return null
  return (
    <p className={cn('flex flex-wrap gap-2 text-sm text-white/85', className)}>
      {parts.map((p) => (
        <span key={p} className="rounded-md bg-black/30 px-2 py-0.5">
          {p}
        </span>
      ))}
    </p>
  )
}