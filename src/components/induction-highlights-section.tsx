'use client'

import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PlayIcon } from '@hugeicons/core-free-icons'
import { cn } from '@/components/craft'

const HIGHLIGHT_VIDEOS = [
  {
    id: 'Icj5VG3Axg8',
    title: 'IDOMA HALL OF FAME INDUCTION CEREMONY 2026',
  },
  {
    id: 'asoGH-iCxio',
    title: 'Chief Godwin Obla (SAN), interview highlights on Idoma Hall Of Fame 2026',
  },
  {
    id: 'PkbeGwqDOqE',
    title: 'Arc Sonny Echono Talks about the future of idoma people',
  },
] as const

function thumbnailUrl(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

function embedUrl(id: string) {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
}

export default function InductionHighlightsSection() {
  const [activeId, setActiveId] = useState<(typeof HIGHLIGHT_VIDEOS)[number]['id']>(
    HIGHLIGHT_VIDEOS[0].id,
  )
  const [playing, setPlaying] = useState(false)
  const activeVideo = HIGHLIGHT_VIDEOS.find((video) => video.id === activeId) ?? HIGHLIGHT_VIDEOS[0]
  const playlist = HIGHLIGHT_VIDEOS.filter((video) => video.id !== activeVideo.id)

  function selectVideo(id: (typeof HIGHLIGHT_VIDEOS)[number]['id']) {
    setActiveId(id)
    setPlaying(true)
  }

  return (
    <section className="not-prose bg-background py-20 md:py-28">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 sm:px-8">
        <div className="flex max-w-3xl flex-col gap-4">
          <span className="text-xs font-semibold tracking-[0.3em] text-amber-700 uppercase">
            2026 Idoma Hall of Fame Induction Ceremony
          </span>
          <h2 className="text-balance text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
            2026 Induction Highlights
          </h2>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(16rem,0.85fr)] lg:gap-8">
          <div className="flex flex-col gap-3">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-neutral-950 ring-1 ring-border">
              {playing ? (
                <iframe
                  key={activeVideo.id}
                  src={embedUrl(activeVideo.id)}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="absolute inset-0 h-full w-full"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  className="group absolute inset-0"
                  aria-label={`Play ${activeVideo.title}`}
                >
                  <img
                    src={thumbnailUrl(activeVideo.id)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35" />
                  <span className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                    <HugeiconsIcon icon={PlayIcon} strokeWidth={2.25} className="size-7" />
                  </span>
                </button>
              )}
            </div>
            <p className="text-sm font-medium text-foreground md:text-base">{activeVideo.title}</p>
          </div>

          <div className="flex flex-col gap-5">
            {playlist.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => selectVideo(video.id)}
                className="group flex flex-col gap-2 text-left"
              >
                <span
                  className={cn(
                    'relative aspect-video overflow-hidden rounded-2xl bg-neutral-950 ring-1 ring-border',
                    'transition-shadow group-hover:ring-foreground/30',
                  )}
                >
                  <img
                    src={thumbnailUrl(video.id)}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" />
                  <span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <HugeiconsIcon icon={PlayIcon} strokeWidth={2.25} className="size-5" />
                  </span>
                </span>
                <span className="text-sm leading-snug font-medium text-foreground">{video.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
