import { SECTION_TYPES } from '@/constants/api'

export const THEME_FONTS = [
  'Inter',
  'Poppins',
  'Playfair Display',
  'Roboto',
  'Montserrat',
]

export const DEFAULT_THEME = {
  primary: '#4f46e5',
  background: '#ffffff',
  text: '#0f172a',
  font: 'Inter',
  buttonRadius: '8px',
}

/** @param {string} type */
export function defaultSectionContent(type) {
  switch (type) {
    case 'about':
      return { html: '', image_url: null }
    case 'schedule':
      return { items: [{ date: '', time: '', title: '', description: '' }] }
    case 'speakers':
      return { items: [{ name: '', role: '', bio: '', photo_url: null }] }
    case 'sponsors':
      return { items: [{ name: '', logo_url: null, website: '' }] }
    case 'venue':
      return { address: '', map_link: '', directions: '' }
    case 'faqs':
      return { items: [{ question: '', answer: '' }] }
    case 'contact':
      return {
        email: '',
        phone: '',
        website: '',
        socials: { twitter: '', instagram: '' },
      }
    case 'custom':
      return { html: '' }
    default:
      return {}
  }
}

export const SECTION_TYPE_LABELS = Object.fromEntries(
  SECTION_TYPES.map((t) => [
    t,
    t.charAt(0).toUpperCase() + t.slice(1).replace('_', ' '),
  ]),
)