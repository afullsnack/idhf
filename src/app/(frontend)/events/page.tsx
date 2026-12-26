import type { Metadata } from 'next'
import type { Event as EventItem, Media } from '@/payload-types'
import { getEvents } from '@/functions/frontend.functions'
import { Button } from '@/components/ui/button'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  ArrowRight02Icon,
  Calendar01Icon,
  Clock01Icon,
  Location01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Events & Programs',
  description:
    'Upcoming events, galas, and cultural programs hosted by the Idoma Hall of Fame.',
}

const dateFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})
const timeFmt = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})

function mediaUrl(media: (number | Media | null) | undefined): string | null {
  return typeof media === 'object' && media ? media.url ?? null : null
}

function detailsHref(event: EventItem): string {
  return event.slug ? `/events/${event.slug}` : '/events'
}

export default async function EventsPage() {
  const events = await getEvents()

  return (
    <section className="not-prose relative overflow-hidden bg-neutral-950 text-white">
      <div
        className="absolute inset-x-0 top-0 h-64"
        style={{ background: 'linear-gradient(180deg, rgba(13,9,6,0) 0%, rgba(60,32,10,0.45) 100%)' }}
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-70"
        style={{ background: 'radial-gradient(80% 55% at 50% 0%, rgba(124,74,30,0.55) 0%, rgba(13,9,6,0) 70%)' }}
        aria-hidden
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 pt-24 pb-20 sm:px-8 md:pt-28">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <span className="text-xs font-semibold tracking-[0.3em] text-amber-300/90 uppercase">
            Events &amp; Programs
          </span>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">All Upcoming Events</h1>
          <p className="text-pretty leading-relaxed text-white/70">
            Explore our galas, lectures, festivals, and community programs. Select an event to view
            details and reserve your tickets.
          </p>
        </div>

        {events.length > 0 ? (
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventListCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="mt-14 flex min-h-[240px] items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/5 p-10 text-center text-white/60">
            <p className="max-w-sm">
              No upcoming events yet. Please check back soon.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

function EventListCard({ event }: { event: EventItem }) {
  const src = mediaUrl(event.image)
  const when = event.date ? new Date(event.date) : null
  const href = detailsHref(event)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl ring-1 ring-white/15">
      <div className="relative h-48 overflow-hidden">
        {src ? (
          <img
            src={src}
            alt={event.title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-[2px] transition-all duration-700 group-hover:scale-115 group-hover:opacity-55 group-hover:blur-[1px]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/70 to-neutral-950">
            <img
              src="/logo.png"
              alt=""
              aria-hidden
              className="absolute top-1/2 left-1/2 size-24 -translate-x-1/2 -translate-y-1/2 object-contain opacity-20"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
        {event.category && (
          <span className="absolute top-4 left-4 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/90 uppercase backdrop-blur-md">
            {event.category}
          </span>
        )}
        {when && (
          <span className="absolute top-4 right-4 font-mono text-xs text-white/80">
            {dateFmt.format(when)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 bg-white/5 p-6 backdrop-blur-md">
        {when && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="flex items-center gap-1.5 text-xs text-white/60">
              <HugeiconsIcon icon={Calendar01Icon} strokeWidth={2} className="size-4 text-amber-300" />
              {dateFmt.format(when)}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-white/60">
              <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} className="size-4 text-amber-300" />
              {timeFmt.format(when)}
            </span>
          </div>
        )}
        <h2 className="text-xl leading-snug font-semibold tracking-tight transition-colors group-hover:text-amber-300">
          <a href={href}>{event.title}</a>
        </h2>
        {event.description && (
          <p className="line-clamp-3 text-sm leading-relaxed text-white/60">{event.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          {event.venue ? (
            <span className="line-clamp-1 text-xs text-white/60">
              <HugeiconsIcon icon={Location01Icon} strokeWidth={2} className="mr-1 inline size-3.5 text-amber-300" />
              {event.venue}
            </span>
          ) : event.expected ? (
            <span className="line-clamp-1 text-xs text-white/60">
              <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} className="mr-1 inline size-3.5 text-amber-300" />
              {event.expected}
            </span>
          ) : (
            <span />
          )}
          <a
            href={href}
            className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-white/70 transition-colors group-hover:text-amber-300"
          >
            View details
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              strokeWidth={2}
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>
        </div>
      </div>
    </article>
  )
}
