'use client'

import { useId, useMemo } from 'react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Badge } from '@/components/ui/badge'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { InducteeListenButton } from '@/components/inductee-listen-button'
import { getInducteeGallery, getInducteePhotoUrl } from '@/lib/inductee-media'
import type { Inductee } from '@/payload-types'

type InducteeDetailDialogProps = {
  inductee: Inductee
  dialogId: string
}

export function InducteeDetailDialog({ inductee, dialogId }: InducteeDetailDialogProps) {
  const titleId = useId()
  const gallery = useMemo(() => getInducteeGallery(inductee), [inductee])
  const fallbackSrc = getInducteePhotoUrl(inductee) ?? '/logo.png'
  const slides = gallery.length > 0 ? gallery : [{ url: fallbackSrc, alt: inductee.name }]
  const useCarousel = slides.length > 1 && typeof IntersectionObserver !== 'undefined'

  return (
    <dialog
      id={dialogId}
      aria-labelledby={titleId}
      aria-hidden="true"
      className="fixed top-1/2 left-1/2 z-50 m-0 w-[min(42rem,calc(100%-2rem))] max-h-[min(90vh,52rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-4xl border border-border bg-background p-6 text-sm text-foreground shadow-lg backdrop:bg-black/80"
      onClose={(event) => {
        event.currentTarget.setAttribute('aria-hidden', 'true')
      }}
      onToggle={(event) => {
        const dialog = event.currentTarget
        if (dialog instanceof HTMLDialogElement && dialog.open) {
          dialog.removeAttribute('aria-hidden')
        }
      }}
    >
      <form method="dialog" className="absolute top-4 right-4">
        <button
          type="submit"
          className="inline-flex size-8 items-center justify-center rounded-4xl hover:bg-muted"
          aria-label="Close"
        >
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
        </button>
      </form>

      <div className="flex flex-col gap-4">
        <h2 id={titleId} className="pr-8 font-heading text-xl leading-snug font-medium">
          {inductee.name}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {inductee.category ? (
            <Badge variant="outline" className="uppercase">
              {inductee.category}
            </Badge>
          ) : null}
          {inductee.year ? <Badge variant="secondary">{inductee.year}</Badge> : null}
        </div>
        {useCarousel ? (
          <Carousel key={inductee.id} opts={{ loop: true, align: 'start' }} className="w-full">
            <CarouselContent className="-ml-0">
              {slides.map((slide) => (
                <CarouselItem key={slide.url} className="pl-0">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted">
                    <img
                      src={slide.url}
                      alt={slide.alt}
                      className="absolute inset-0 size-full object-cover"
                      onError={(event) => {
                        event.currentTarget.src = '/logo.png'
                      }}
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-3" />
            <CarouselNext className="right-3" />
          </Carousel>
        ) : (
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted">
            <img
              src={slides[0]!.url}
              alt={slides[0]!.alt}
              className="absolute inset-0 size-full object-cover"
              onError={(event) => {
                event.currentTarget.src = '/logo.png'
              }}
            />
          </div>
        )}
        <p className="max-h-48 overflow-y-auto text-base leading-relaxed text-foreground">
          {inductee.shortDescription}
        </p>
        <InducteeListenButton inductee={inductee} />
      </div>
    </dialog>
  )
}
