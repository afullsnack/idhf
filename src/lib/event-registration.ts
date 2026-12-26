export interface EventRegistrationInput {
  eventId?: number
  slug?: string
  attendeeName: string
  email: string
  phone?: string
  quantity: number
  notes?: string
}

export type EventRegistrationResult =
  | {
      ok: true
      ticketCode: string
      attendeeName: string
      quantity: number
      email: string
      event: {
        id: number
        title: string
        date: string | null
        venue: string | null
        slug: string | null
      }
    }
  | {
      ok: false
      error: string
    }
