'use client'

import { useId, useState } from 'react'
import type { Event as EventItem } from '@/payload-types'
import type { EventRegistrationResult } from '@/lib/event-registration'
import { useRegisterForEvent } from '@/hooks/use-register-for-event'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Loading03Icon,
  Ticket01Icon,
} from '@hugeicons/core-free-icons'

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

const inputClass =
  'h-11 rounded-xl border-white/15 bg-white/5 text-white placeholder:text-white/40 focus-visible:border-amber-300/60 focus-visible:ring-amber-300/30'

interface IEventRegistrationFormProps {
  event: EventItem
}

export default function EventRegistrationForm({ event }: IEventRegistrationFormProps) {
  const formId = useId()
  const register = useRegisterForEvent([String(event.id)])
  const [result, setResult] = useState<EventRegistrationResult | null>(null)
  const [form, setForm] = useState({
    attendeeName: '',
    email: '',
    phone: '',
    quantity: '1',
    notes: '',
  })

  const when = event.date ? new Date(event.date) : null

  const update = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = (submitEvent: React.FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault()
    register.mutate(
      {
        eventId: event.id,
        attendeeName: form.attendeeName,
        email: form.email,
        phone: form.phone || undefined,
        quantity: Number(form.quantity),
        notes: form.notes || undefined,
      },
      {
        onSuccess: (data) => setResult(data),
      }
    )
  }

  if (event.registerUrl) {
    return (
      <div className="rounded-3xl border border-white/15 bg-white/5 p-7 backdrop-blur-md sm:p-9">
        <h2 className="text-2xl font-semibold tracking-tight">Register for this event</h2>
        <p className="mt-2 text-white/70">
          Registration for this event is handled on an external page.
        </p>
        <Button
          size="lg"
          nativeButton={false}
          render={<a href={event.registerUrl} target="_blank" rel="noopener noreferrer" />}
          className="mt-6 rounded-full bg-white text-neutral-950 hover:bg-white/90"
        >
          Continue to registration
          <span data-icon="inline-end">
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.25} />
          </span>
        </Button>
      </div>
    )
  }

  if (result?.ok) {
    return (
      <div className="rounded-3xl border border-amber-300/30 bg-amber-300/5 p-7 backdrop-blur-md sm:p-9">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-300/15 text-amber-300">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} className="size-6" />
        </span>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight">You&apos;re registered!</h2>
        <p className="mt-2 text-white/70">
          A confirmation with your ticket and reservation details has been sent to{' '}
          <span className="font-medium text-white">{result.email}</span>.
        </p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-white/40 uppercase">
            <HugeiconsIcon icon={Ticket01Icon} strokeWidth={2} className="size-4 text-amber-300" />
            Your ticket
          </div>
          <p className="mt-3 font-mono text-2xl tracking-[0.15em] text-white">
            {result.ticketCode}
          </p>
          <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-white/40">Attendee</dt>
              <dd className="font-medium text-white/85">{result.attendeeName}</dd>
            </div>
            <div>
              <dt className="text-white/40">Tickets</dt>
              <dd className="font-medium text-white/85">{result.quantity}</dd>
            </div>
            <div>
              <dt className="text-white/40">Date</dt>
              <dd className="font-medium text-white/85">
                {when ? dateFmt.format(when) : 'To be announced'}
              </dd>
            </div>
            <div>
              <dt className="text-white/40">Time</dt>
              <dd className="font-medium text-white/85">
                {when ? timeFmt.format(when) : 'To be announced'}
              </dd>
            </div>
          </dl>
        </div>
        <p className="mt-5 text-sm text-white/50">
          Please keep your ticket code handy — you&apos;ll present it at the entrance.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-3xl border border-white/15 bg-white/5 p-7 backdrop-blur-md sm:p-9">
      <h2 className="text-2xl font-semibold tracking-tight">Register for this event</h2>
      <p className="mt-2 text-white/70">
        Reserve your spot and we&apos;ll email your ticket and reservation details.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${formId}-name`} className="text-white/80">
            Full name
          </Label>
          <Input
            id={`${formId}-name`}
            required
            autoComplete="name"
            value={form.attendeeName}
            onChange={(event) => update('attendeeName', event.target.value)}
            placeholder="Adaeze Ochekwu"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${formId}-email`} className="text-white/80">
              Email address
            </Label>
            <Input
              id={`${formId}-email`}
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${formId}-phone`} className="text-white/80">
              Phone <span className="text-white/40">(optional)</span>
            </Label>
            <Input
              id={`${formId}-phone`}
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              placeholder="+234 800 000 0000"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={`${formId}-quantity`} className="text-white/80">
            Number of tickets
          </Label>
          <Input
            id={`${formId}-quantity`}
            type="number"
            min={1}
            max={10}
            required
            value={form.quantity}
            onChange={(event) => update('quantity', event.target.value)}
            className={`${inputClass} max-w-32`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={`${formId}-notes`} className="text-white/80">
            Notes <span className="text-white/40">(optional)</span>
          </Label>
          <Textarea
            id={`${formId}-notes`}
            rows={3}
            value={form.notes}
            onChange={(event) => update('notes', event.target.value)}
            placeholder="Any special requests or accessibility needs?"
            className="rounded-xl border-white/15 bg-white/5 text-white placeholder:text-white/40 focus-visible:border-amber-300/60 focus-visible:ring-amber-300/30"
          />
        </div>

        {register.isError && (
          <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200" role="alert">
            {register.error.message}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={register.isPending}
          className="mt-1 self-start rounded-full bg-white text-neutral-950 hover:bg-white/90"
        >
          {register.isPending ? (
            <>
              Reserving…
              <span data-icon="inline-end">
                <HugeiconsIcon icon={Loading03Icon} strokeWidth={2.25} className="animate-spin" />
              </span>
            </>
          ) : (
            <>
              Reserve my tickets
              <span data-icon="inline-end">
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.25} />
              </span>
            </>
          )}
        </Button>
      </form>
    </div>
  )
}
