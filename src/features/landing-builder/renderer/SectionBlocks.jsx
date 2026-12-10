/** Plain-text section bodies (no dangerouslySetInnerHTML). */

function Plain({ children }) {
  return (
    <div className="whitespace-pre-line text-base leading-relaxed opacity-90">
      {children}
    </div>
  )
}

export function AboutSection({ content }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      {content?.image_url ? (
        <img
          src={content.image_url}
          alt=""
          className="w-full rounded-xl object-cover shadow-md"
        />
      ) : null}
      <Plain>{content?.html || ''}</Plain>
    </div>
  )
}

export function ScheduleSection({ content }) {
  const items = content?.items || []
  if (!items.length) return <p className="text-sm opacity-70">No schedule items yet.</p>
  return (
    <ul className="space-y-4">
      {items.map((item, i) => (
        <li
          key={i}
          className="rounded-xl border border-black/10 bg-white/50 p-4 shadow-sm"
        >
          <p className="text-sm font-medium opacity-80">
            {[item.date, item.time].filter(Boolean).join(' · ')}
          </p>
          <p className="mt-1 text-lg font-semibold">{item.title}</p>
          {item.description ? (
            <p className="mt-1 whitespace-pre-line text-sm opacity-80">
              {item.description}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

export function SpeakersSection({ content }) {
  const items = content?.items || []
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {items.map((item, i) => (
        <article
          key={i}
          className="flex gap-4 rounded-xl border border-black/10 bg-white/50 p-4"
        >
          {item.photo_url ? (
            <img
              src={item.photo_url}
              alt=""
              className="size-20 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="size-20 shrink-0 rounded-full bg-black/10" />
          )}
          <div>
            <p className="font-semibold">{item.name}</p>
            <p className="text-sm opacity-80">{item.role}</p>
            {item.bio ? (
              <p className="mt-2 whitespace-pre-line text-sm opacity-80">{item.bio}</p>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  )
}

export function SponsorsSection({ content }) {
  const items = content?.items || []
  return (
    <div className="flex flex-wrap gap-6">
      {items.map((item, i) => (
        <div key={i} className="flex flex-col items-center gap-2 text-center">
          {item.logo_url ? (
            <img src={item.logo_url} alt="" className="h-14 max-w-[140px] object-contain" />
          ) : (
            <div className="flex h-14 w-28 items-center justify-center rounded bg-black/10 text-sm">
              {item.name}
            </div>
          )}
          {item.website ? (
            <a
              href={item.website}
              className="text-sm underline opacity-80"
              target="_blank"
              rel="noreferrer"
            >
              {item.name}
            </a>
          ) : (
            <span className="text-sm">{item.name}</span>
          )}
        </div>
      ))}
    </div>
  )
}

export function VenueSection({ content }) {
  return (
    <div className="space-y-2 text-sm">
      <Plain>{content?.address}</Plain>
      {content?.directions ? (
        <p className="whitespace-pre-line opacity-80">{content.directions}</p>
      ) : null}
      {content?.map_link ? (
        <a href={content.map_link} className="inline-block text-sm underline" target="_blank" rel="noreferrer">
          View map
        </a>
      ) : null}
    </div>
  )
}

export function FaqsSection({ content }) {
  const items = content?.items || []
  return (
    <dl className="space-y-4">
      {items.map((item, i) => (
        <div key={i}>
          <dt className="font-semibold">{item.question}</dt>
          <dd className="mt-1 whitespace-pre-line text-sm opacity-90">{item.answer}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ContactSection({ content }) {
  const socials = content?.socials || {}
  return (
    <ul className="space-y-1 text-sm">
      {content?.email ? <li>Email: {content.email}</li> : null}
      {content?.phone ? <li>Phone: {content.phone}</li> : null}
      {content?.website ? (
        <li>
          <a href={content.website} className="underline" target="_blank" rel="noreferrer">
            Website
          </a>
        </li>
      ) : null}
      {socials.twitter ? <li>Twitter: {socials.twitter}</li> : null}
      {socials.instagram ? <li>Instagram: {socials.instagram}</li> : null}
    </ul>
  )
}

export function CustomSection({ content }) {
  return <Plain>{content?.html || ''}</Plain>
}

export const SECTION_RENDERERS = {
  about: AboutSection,
  schedule: ScheduleSection,
  speakers: SpeakersSection,
  sponsors: SponsorsSection,
  venue: VenueSection,
  faqs: FaqsSection,
  contact: ContactSection,
  custom: CustomSection,
}