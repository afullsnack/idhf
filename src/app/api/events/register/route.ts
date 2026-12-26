import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { EventRegistrationInput, EventRegistrationResult } from '@/lib/event-registration'
import type { Event } from '@/payload-types'
import type { NextRequest } from 'next/server'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_QUANTITY = 10

function badRequest(error: string, status: number): Response {
  const result: EventRegistrationResult = { ok: false, error }
  return Response.json(result, { status })
}

/**
 * Public endpoint used by the event page registration form. Validates the
 * payload, resolves the published event, and creates the registration — the
 * collection's afterChange hook then emails the attendee their ticket.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Partial<EventRegistrationInput> | null

  const attendeeName = typeof body?.attendeeName === 'string' ? body.attendeeName.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : ''
  const notes = typeof body?.notes === 'string' ? body.notes.trim() : ''
  const quantity = Number(body?.quantity ?? 1)

  if (!attendeeName) {
    return badRequest('Please enter your full name.', 400)
  }
  if (!EMAIL_REGEX.test(email)) {
    return badRequest('Please enter a valid email address.', 400)
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return badRequest(`Please choose between 1 and ${MAX_QUANTITY} tickets.`, 400)
  }

  const hasEventId = typeof body?.eventId === 'number' && Number.isInteger(body.eventId)
  const slug = typeof body?.slug === 'string' ? body.slug.trim() : ''
  if (!hasEventId && !slug) {
    return badRequest('Missing event reference.', 400)
  }

  try {
    const config = await configPromise
    const payload = await getPayload({ config })

    const { docs } = await payload.find({
      collection: 'events',
      draft: false,
      overrideAccess: false,
      where: hasEventId ? { id: { equals: body!.eventId } } : { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })

    const event = docs[0] as Event | undefined
    if (!event) {
      return badRequest('We could not find that event. It may no longer be open for registration.', 404)
    }

    const registration = await payload.create({
      collection: 'event-registrations',
      overrideAccess: false,
      data: {
        event: event.id,
        attendeeName,
        email,
        phone: phone || undefined,
        quantity,
        notes: notes || undefined,
      },
    })

    const result: EventRegistrationResult = {
      ok: true,
      ticketCode: registration.ticketCode ?? '',
      attendeeName: registration.attendeeName,
      quantity: registration.quantity ?? 1,
      email: registration.email,
      event: {
        id: event.id,
        title: event.title,
        date: event.date ?? null,
        venue: event.venue ?? null,
        slug: event.slug ?? null,
      },
    }
    return Response.json(result)
  } catch (error) {
    console.error('[event-registration] Failed to create registration', error)
    return badRequest('We could not complete your registration. Please try again.', 500)
  }
}
