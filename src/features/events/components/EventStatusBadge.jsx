import { Badge } from '@/components/ui/Badge'
import { EVENT_STATUS } from '@/constants/api'
import { eventStatusLabel } from '@/lib/format'

const VARIANTS = {
  [EVENT_STATUS.DRAFT]: 'gray',
  [EVENT_STATUS.PUBLISHED]: 'green',
  [EVENT_STATUS.UNPUBLISHED]: 'amber',
  [EVENT_STATUS.CLOSED]: 'orange',
  [EVENT_STATUS.CANCELLED]: 'red',
  [EVENT_STATUS.TAKEN_DOWN]: 'darkred',
}

/** @param {{ status: string, registrationsClosed?: boolean }} props */
export function EventStatusBadge({ status, registrationsClosed }) {
  const variant = VARIANTS[status] ?? 'gray'
  let label = eventStatusLabel(status)

  if (status === EVENT_STATUS.PUBLISHED && registrationsClosed) {
    label = 'Registrations closed'
  }

  return <Badge variant={variant}>{label}</Badge>
}