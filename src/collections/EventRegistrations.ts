import { randomBytes } from 'crypto'
import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  CollectionConfig,
} from 'payload'
import { admins } from '../access/admins'
import { buildEventRegistrationEmail } from '@/emails/event-registration'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function generateTicketCode(): string {
  return `IDHOF-${randomBytes(5).toString('hex').toUpperCase()}`
}

/**
 * Assigns a unique ticket code to every new registration. Generated on the
 * server so attendees cannot choose (or collide on) their own code.
 */
const assignTicketCode: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create' || data.ticketCode) return data

  let code = generateTicketCode()
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { totalDocs } = await req.payload.count({
      collection: 'event-registrations',
      where: { ticketCode: { equals: code } },
      overrideAccess: true,
    })
    if (totalDocs === 0) break
    code = generateTicketCode()
  }

  data.ticketCode = code
  return data
}

/**
 * Emails the attendee their ticket and reservation details after a successful
 * registration. Failures are logged but never block the registration itself —
 * the reservation is still valid and visible in the admin panel.
 */
const sendConfirmationEmail: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc

  try {
    const eventId = typeof doc.event === 'object' && doc.event ? doc.event.id : doc.event
    if (!eventId) return doc

    const event = await req.payload.findByID({
      collection: 'events',
      id: eventId,
      depth: 0,
      overrideAccess: true,
    })

    const { subject, html, text } = buildEventRegistrationEmail({
      attendeeName: doc.attendeeName,
      email: doc.email,
      phone: doc.phone,
      quantity: doc.quantity ?? 1,
      ticketCode: doc.ticketCode,
      notes: doc.notes,
      event: {
        title: event.title,
        date: event.date,
        venue: event.venue,
        expected: event.expected,
        slug: event.slug,
      },
    })

    await req.payload.sendEmail({
      to: doc.email,
      subject,
      html,
      text,
    })
  } catch (error) {
    req.payload.logger.error(
      `[event-registrations] Failed to send confirmation email for ${doc.ticketCode}: ${
        error instanceof Error ? error.message : String(error)
      }`
    )
  }

  return doc
}

export const EventRegistrations: CollectionConfig = {
  slug: 'event-registrations',
  labels: {
    singular: 'Registration',
    plural: 'Registrations',
  },
  admin: {
    useAsTitle: 'attendeeName',
    group: 'Homepage',
    description: 'Attendee registrations captured through the public event pages.',
    defaultColumns: ['attendeeName', 'email', 'event', 'quantity', 'ticketCode', 'createdAt'],
  },
  defaultSort: '-createdAt',
  access: {
    admin: admins,
    // Anyone can register for an event; only admins can view or manage the list.
    create: () => true,
    read: admins,
    update: admins,
    delete: admins,
  },
  hooks: {
    beforeChange: [assignTicketCode],
    afterChange: [sendConfirmationEmail],
  },
  fields: [
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      required: true,
      admin: {
        description: 'The event this attendee is registering for.',
      },
    },
    {
      name: 'attendeeName',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'text',
      required: true,
      validate: (value: string | null | undefined) => {
        if (!value) return 'An email address is required.'
        if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address.'
        return true
      },
      admin: {
        description: 'The ticket and reservation confirmation is sent here.',
      },
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'quantity',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 1,
      max: 10,
      admin: {
        description: 'Number of tickets reserved.',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        description: 'Optional message or special request from the attendee.',
      },
    },
    {
      name: 'ticketCode',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Auto-generated code used as the attendee ticket.',
      },
    },
  ],
  timestamps: true,
}
