import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { Badge } from '@/components/ui/badge'
import { InducteeListenButton } from '@/components/inductee-listen-button'
import { InducteeScrollProgress } from '@/components/inductee-scroll-progress'
import { biographyBlockDocument, getBiographyBlocks } from '@/lib/inductee-biography'
import { getInducteeGallery, getInducteePhotoUrl } from '@/lib/inductee-media'
import { cn } from '@/lib/utils'
import type { Inductee } from '@/payload-types'

const PHOTO_PLACEMENTS = ['left', 'right', 'full', 'left'] as const

type PhotoPlacement = (typeof PHOTO_PLACEMENTS)[number]

function placementFor(index: number): PhotoPlacement {
  return PHOTO_PLACEMENTS[index % PHOTO_PLACEMENTS.length]
}

function MagazinePhoto({
  src,
  alt,
  placement,
}: {
  src: string
  alt: string
  placement: PhotoPlacement
}) {
  return (
    <figure
      className={cn(
        'mb-4 overflow-hidden rounded-sm bg-neutral-100',
        placement === 'left' && 'sm:float-left sm:mr-6 sm:mb-3 sm:w-[min(42%,18rem)]',
        placement === 'right' && 'sm:float-right sm:ml-6 sm:mb-3 sm:w-[min(42%,18rem)]',
        placement === 'full' && 'clear-both my-8 w-full',
      )}
    >
      <img
        src={src}
        alt={alt}
        className={cn(
          'w-full object-cover',
          placement === 'full' ? 'max-h-[28rem]' : 'aspect-[4/5]',
        )}
      />
    </figure>
  )
}

export function InducteeMagazine({ inductee }: { inductee: Inductee }) {
  const gallery = getInducteeGallery(inductee)
  const headerSrc = getInducteePhotoUrl(inductee) ?? '/logo.png'
  const blocks = getBiographyBlocks(inductee)
  const photos = gallery.length > 0 ? gallery : [{ url: headerSrc, alt: inductee.name }]
  const hasBiography = Boolean(inductee.biography?.root?.children?.length)

  const photoSlots = photos.map((photo, index) => ({
    ...photo,
    placement: placementFor(index),
    afterBlock:
      blocks.length === 0
        ? 0
        : Math.min(blocks.length - 1, Math.round((index * (blocks.length - 1)) / Math.max(photos.length - 1, 1))),
  }))

  return (
    <article className="bg-white text-neutral-950">
      <header className="relative isolate min-h-[22rem] overflow-hidden md:min-h-[28rem]">
        <img
          src={headerSrc}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
        <div className="relative mx-auto flex min-h-[22rem] max-w-4xl flex-col justify-end gap-4 px-4 py-12 sm:px-6 md:min-h-[28rem] md:px-8">
          <Link
            href="/inductees"
            className="w-fit text-xs font-semibold tracking-[0.3em] text-white/80 uppercase hover:text-white"
          >
            Inductees
          </Link>
          <h1 className="max-w-3xl text-4xl leading-[1.05] font-bold tracking-tight text-white md:text-6xl">
            {inductee.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            {inductee.category ? (
              <Badge variant="outline" className="border-white/40 bg-white/10 text-white uppercase">
                {inductee.category}
              </Badge>
            ) : null}
            {inductee.year ? (
              <Badge variant="secondary" className="bg-white/90 text-neutral-900">
                {inductee.year}
              </Badge>
            ) : null}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {hasBiography ? (
            <p className="max-w-xl text-pretty text-lg leading-relaxed text-neutral-600 italic">
              {inductee.shortDescription}
            </p>
          ) : (
            <span />
          )}
          <InducteeListenButton inductee={inductee} className="sm:w-auto" />
        </div>

        <div className="magazine-body text-[1.05rem] leading-8 text-neutral-800 after:clear-both after:block after:content-['']">
          {blocks.length === 0 ? (
            <p>Biography coming soon.</p>
          ) : (
            blocks.map((block, blockIndex) => (
              <div key={`${block.type}-${blockIndex}`}>
                {photoSlots
                  .filter((photo) => photo.afterBlock === blockIndex)
                  .map((photo, photoIndex) => (
                    <MagazinePhoto
                      key={`${photo.url}-${photo.placement}-${photoIndex}`}
                      src={photo.url}
                      alt={photo.alt}
                      placement={photo.placement}
                    />
                  ))}
                <RichText
                  data={biographyBlockDocument(block)}
                  className="mb-5 [&_a]:underline [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6"
                />
              </div>
            ))
          )}
          {photoSlots
            .filter((photo) => photo.afterBlock >= blocks.length)
            .map((photo) => (
              <MagazinePhoto
                key={`${photo.url}-end`}
                src={photo.url}
                alt={photo.alt}
                placement={photo.placement}
              />
            ))}
        </div>
      </div>

      <InducteeScrollProgress />
    </article>
  )
}
