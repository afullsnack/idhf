import configPromise from '@payload-config'
import { INDUCTEES_CAROUSEL_LIMIT, INDUCTEES_PAGE_SIZE } from '@/constants/inductees'
import type { Artifact, Event as EventItem, HeroSlide, Inductee } from '@/payload-types'
import { getPayload } from 'payload'

export type InducteesPageResult = {
  docs: Inductee[]
  totalDocs: number
  totalPages: number
  page: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const config = await configPromise
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'hero-slides',
    draft: false,
    overrideAccess: false,
    sort: 'order',
    depth: 1,
    pagination: false,
  })

  return docs as HeroSlide[]
}

export async function getInductees(): Promise<Inductee[]> {
  const config = await configPromise
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'inductees',
    draft: false,
    overrideAccess: false,
    sort: '-createdAt',
    depth: 1,
    pagination: false,
    limit: INDUCTEES_CAROUSEL_LIMIT,
    where: {
      _status: {
        not_equals: 'draft',
      },
    },
  })

  return docs as Inductee[]
}

/**
 * Paginated inductees for `/inductees`. Page size is `INDUCTEES_PAGE_SIZE`
 * unless `limit` is passed.
 */
export async function getInducteesPage(options?: {
  page?: number
  limit?: number
}): Promise<InducteesPageResult> {
  const config = await configPromise
  const payload = await getPayload({ config })
  const limit = options?.limit ?? INDUCTEES_PAGE_SIZE
  let page = Math.max(1, options?.page ?? 1)

  const findPage = (pageNumber: number) =>
    payload.find({
      collection: 'inductees',
      draft: false,
      overrideAccess: false,
      sort: '-createdAt',
      depth: 1,
      limit,
      page: pageNumber,
      pagination: true,
      where: {
        _status: {
          not_equals: 'draft',
        },
      },
    })

  let result = await findPage(page)

  if (page > result.totalPages && result.totalPages > 0) {
    page = result.totalPages
    result = await findPage(page)
  }

  return {
    docs: result.docs as Inductee[],
    totalDocs: result.totalDocs,
    totalPages: result.totalPages,
    page: result.page ?? page,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
  }
}

export async function getInducteeById(id: string): Promise<Inductee | null> {
  const numericId = Number.parseInt(id, 10)
  if (!Number.isInteger(numericId) || numericId < 1) return null

  const config = await configPromise
  const payload = await getPayload({ config })

  try {
    const doc = await payload.findByID({
      collection: 'inductees',
      id: numericId,
      draft: false,
      overrideAccess: false,
      depth: 1,
    })

    if (!doc || (doc._status && doc._status !== 'published')) return null
    return doc as Inductee
  } catch {
    return null
  }
}

export async function getArtifacts(): Promise<Artifact[]> {
  const config = await configPromise
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'artifacts',
    draft: false,
    overrideAccess: false,
    sort: '-createdAt',
    depth: 1,
    pagination: false,
    limit: 10,
  })

  return docs as Artifact[]
}

export async function getEvents(): Promise<EventItem[]> {
  const config = await configPromise
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'events',
    draft: false,
    overrideAccess: false,
    sort: 'date',
    depth: 1,
    pagination: false,
    limit: 20,
  })

  return docs as EventItem[]
}

/**
 * Fetches a single published event by its slug for the public
 * `/events/[slug]` page. Returns null when no published event matches.
 */
export async function getEventBySlug(slug: string): Promise<EventItem | null> {
  const config = await configPromise
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'events',
    draft: false,
    overrideAccess: false,
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
  })

  return (docs[0] as EventItem | undefined) ?? null
}