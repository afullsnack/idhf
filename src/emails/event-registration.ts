import type { Event } from '@/payload-types'

const dateFmt = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const timeFmt = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})

export interface EventRegistrationEmailDetails {
  attendeeName: string
  email: string
  phone?: string | null
  quantity: number
  ticketCode: string
  notes?: string | null
  event: Pick<Event, 'title' | 'date' | 'venue' | 'expected'> & { slug?: string | null }
}

export function buildEventRegistrationEmail(details: EventRegistrationEmailDetails): {
  subject: string
  html: string
  text: string
} {
  const { attendeeName, quantity, ticketCode, notes, event } = details
  const when = event.date ? new Date(event.date) : null
  const dateLabel = when ? dateFmt.format(when) : 'To be announced'
  const timeLabel = when ? timeFmt.format(when) : 'To be announced'
  const venueLabel = event.venue || 'To be announced'
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'https://idomahalloffame.org'
  const eventPath = event.slug ? `/events/${event.slug}` : '/events'
  const eventUrl = `${baseUrl}${eventPath}`

  const subject = `Your ticket for ${event.title} — Idoma Hall of Fame`

  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 0;color:#6b7280;font-size:14px;">${label}</td><td style="padding:6px 0;text-align:right;font-weight:600;color:#111827;font-size:14px;">${value}</td></tr>`

  const html = [
    '<div style="font-family: Arial, Helvetica, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto;">',
    '<h1 style="font-size: 24px; margin-bottom: 8px;">Your reservation is confirmed</h1>',
    `<p style="margin: 0 0 20px; color: #374151;">Hi <strong>${attendeeName}</strong>, thank you for registering. Here are your ticket and reservation details.</p>`,
    '<div style="border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin-bottom: 20px;">',
    `<p style="margin: 0 0 4px; font-size: 18px; font-weight: 700;">${event.title}</p>`,
    '<table style="width: 100%; border-collapse: collapse; margin-top: 12px;">',
    row('Date', dateLabel),
    row('Time', timeLabel),
    row('Venue', venueLabel),
    row('Tickets', String(quantity)),
    row('Ticket code', `<span style="font-family: monospace; letter-spacing: 1px;">${ticketCode}</span>`),
    '</table>',
    '</div>',
    notes
      ? `<p style="margin: 0 0 16px; color: #374151;"><strong>Your note:</strong> ${notes}</p>`
      : '',
    '<p style="margin: 0 0 24px;">Please keep this email — present your ticket code at the entrance. You can also view the event details online.</p>',
    `<p style="margin: 0 0 24px;"><a href="${eventUrl}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:9999px;font-weight:600;">View event details</a></p>`,
    '<p style="font-size: 14px; color: #6b7280;">Warm regards,<br />The Idoma Hall of Fame Team</p>',
    '</div>',
  ].join('')

  const text = [
    `Your reservation is confirmed`,
    ``,
    `Hi ${attendeeName}, thank you for registering. Here are your ticket and reservation details.`,
    ``,
    `Event: ${event.title}`,
    `Date: ${dateLabel}`,
    `Time: ${timeLabel}`,
    `Venue: ${venueLabel}`,
    `Tickets: ${quantity}`,
    `Ticket code: ${ticketCode}`,
    notes ? `Your note: ${notes}` : '',
    ``,
    `View event details: ${eventUrl}`,
    ``,
    `Warm regards,`,
    `The Idoma Hall of Fame Team`,
  ]
    .filter(Boolean)
    .join('\n')

  return { subject, html, text }
}
