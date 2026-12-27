import type { Inductee, Media } from '@/payload-types'

export function mediaUrl(media: (number | Media | null) | undefined): string | null {
  return typeof media === 'object' && media ? (media.url ?? null) : null
}

/** Primary photo URL, falling back to the first additional photo when needed. */
export function getInducteePhotoUrl(
  inductee: Pick<Inductee, 'photo'> & { photos?: Inductee['photos'] },
): string | null {
  const primary = mediaUrl(inductee.photo)
  if (primary) return primary

  for (const photo of inductee.photos ?? []) {
    const url = mediaUrl(photo)
    if (url) return url
  }

  return null
}

export type InducteeGalleryImage = {
  url: string
  alt: string
}

/** Ordered unique gallery: primary photo first, then additional photos. */
export function getInducteeGallery(
  inductee: Pick<Inductee, 'name' | 'photo'> & { photos?: Inductee['photos'] },
): InducteeGalleryImage[] {
  const seen = new Set<string>()
  const images: InducteeGalleryImage[] = []

  const push = (media: number | Media | null | undefined, alt: string) => {
    const url = mediaUrl(media)
    if (!url || seen.has(url)) return
    seen.add(url)
    images.push({ url, alt })
  }

  push(inductee.photo, inductee.name)

  for (const [index, photo] of (inductee.photos ?? []).entries()) {
    push(photo, `${inductee.name} photo ${index + 2}`)
  }

  return images
}
