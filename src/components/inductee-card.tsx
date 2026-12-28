'use client'

import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { InducteeDetailDialog } from '@/components/inductee-detail-dialog'
import { InducteeListenButton } from '@/components/inductee-listen-button'
import { useInducteeBio } from '@/hooks/use-inductee-bio'
import { getInducteePhotoUrl } from '@/lib/inductee-media'
import { cn } from '@/lib/utils'
import type { Inductee } from '@/payload-types'

interface InducteeCardProps {
  inductee: Inductee
  /** Opens the details dialog. Only passed on `/inductees`. */
  detailsEnabled?: boolean
}

function openInducteeDialog(dialogId: string) {
  const panel = document.getElementById(dialogId)
  if (!(panel instanceof HTMLDialogElement)) return
  panel.removeAttribute('aria-hidden')
  if (!panel.open) panel.showModal()
}

export function InducteeCard({ inductee, detailsEnabled = false }: InducteeCardProps) {
  const { preload } = useInducteeBio()
  const src = getInducteePhotoUrl(inductee) ?? '/logo.png'
  const bio = String(inductee.shortDescription ?? '')
  const shortSnippet = bio.slice(0, 160)
  const dialogId = `inductee-details-${inductee.id}`

  const warmup = () => {
    if (bio) preload(inductee.id, bio)
  }

  const openDetails = () => openInducteeDialog(dialogId)

  const body = (
    <>
      <div className="relative mb-4 h-48 overflow-hidden rounded-lg bg-neutral-100">
        <img
          src={src}
          alt={inductee.name}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-80 transition-opacity duration-300 group-hover:opacity-100"
          onError={(event) => {
            event.currentTarget.src = '/logo.png'
          }}
        />
        {inductee.year ? (
          <span className="absolute top-3 left-3 rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-700 backdrop-blur-sm">
            {inductee.year}
          </span>
        ) : null}
      </div>

      <h3 className="text-lg leading-snug font-semibold tracking-tight transition-colors group-hover:text-neutral-700">
        {inductee.name}
      </h3>

      <Badge variant="outline" className="mb-3 text-xs tracking-wider text-neutral-600 uppercase">
        {inductee.category}
      </Badge>

      <p className="mb-4 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-600">{shortSnippet}</p>
    </>
  )

  return (
    <>
      <article
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition-all hover:border-neutral-300 hover:shadow-md"
        onPointerEnter={warmup}
      >
        {detailsEnabled ? (
          <button
            type="button"
            className="flex flex-1 flex-col text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            aria-label={`View details for ${inductee.name}`}
            command="show-modal"
            commandfor={dialogId}
            onClick={openDetails}
          >
            {body}
          </button>
        ) : (
          <div className="flex flex-1 flex-col">{body}</div>
        )}

        <div className="mt-auto flex flex-col gap-2 sm:flex-row">
          <InducteeListenButton inductee={inductee} className="min-w-0 w-full flex-1" />
          {detailsEnabled ? (
            <button
              type="button"
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'min-w-0 w-full flex-1 shrink overflow-hidden',
              )}
              aria-label={`Read more about ${inductee.name}`}
              command="show-modal"
              commandfor={dialogId}
              onClick={openDetails}
            >
              <span className="min-w-0 truncate">Read more</span>
            </button>
          ) : null}
        </div>
      </article>
      {detailsEnabled ? (
        <InducteeDetailDialog inductee={inductee} dialogId={dialogId} />
      ) : null}
    </>
  )
}
