'use client'

import { useMemo, useRef } from 'react'
import Autoplay from 'embla-carousel-autoplay'
import { Badge } from '@/components/ui/badge'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { InducteeListenButton } from '@/components/inductee-listen-button'
import { getInducteeGallery, getInducteePhotoUrl } from '@/lib/inductee-media'
import type { Inductee } from '@/payload-types'

type InducteeDetailDialogProps = {
  inductee: Inductee | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function InducteeDetailDialog({
  inductee,
  open,
  onOpenChange,
}: InducteeDetailDialogProps) {
  const autoplay = useRef(
    Autoplay({
      delay: 4000,
      stopOnMouseEnter: true,
      stopOnInteraction: false,
    }),
  )

  const gallery = useMemo(
    () => (inductee ? getInducteeGallery(inductee) : []),
    [inductee],
  )
  const fallbackSrc = inductee ? (getInducteePhotoUrl(inductee) ?? '/logo.png') : '/logo.png'
  const slides = gallery.length > 0 ? gallery : inductee ? [{ url: fallbackSrc, alt: inductee.name }] : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(90vh,52rem)] flex-col gap-4 overflow-hidden sm:max-w-2xl">
        {inductee ? (
          <>
            <DialogHeader className="shrink-0">
              <DialogTitle className="pr-8 text-xl leading-snug">{inductee.name}</DialogTitle>
              <div className="flex flex-wrap items-center gap-2">
                {inductee.category ? (
                  <Badge variant="outline" className="uppercase">
                    {inductee.category}
                  </Badge>
                ) : null}
                {inductee.year ? (
                  <Badge variant="secondary">{inductee.year}</Badge>
                ) : null}
              </div>
              {slides.length > 0 ? (
                typeof IntersectionObserver === 'undefined' ? (
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted">
                    <img
                      src={slides[0]!.url}
                      alt={slides[0]!.alt}
                      className="absolute inset-0 size-full object-cover"
                    />
                  </div>
                ) : (
                  <Carousel
                    key={inductee.id}
                    opts={{ loop: slides.length > 1, align: 'start' }}
                    plugins={slides.length > 1 ? [autoplay.current] : []}
                    className="w-full"
                  >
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
                    {slides.length > 1 ? (
                      <>
                        <CarouselPrevious className="left-3" />
                        <CarouselNext className="right-3" />
                      </>
                    ) : null}
                  </Carousel>
                )
              ) : null}
              <DialogDescription className="max-h-48 overflow-y-auto text-base leading-relaxed text-foreground">
                {inductee.shortDescription}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="shrink-0 sm:justify-stretch">
              <InducteeListenButton inductee={inductee} />
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
