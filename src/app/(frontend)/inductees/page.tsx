import type { Metadata } from 'next'
import { getInducteesPage } from '@/functions/frontend.functions'
import { INDUCTEES_PAGE_SIZE } from '@/constants/inductees'
import { Section, Container } from '@/components/craft'
import { InducteesGrid } from '@/components/inductees-grid'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Inductees – Idoma Hall of Fame',
  description:
    'Explore the distinguished individuals honoured in the Idoma Hall of Fame across traditional leadership, academia, sports, culture, and more.',
}

type InducteesPageProps = {
  searchParams: Promise<{ page?: string }>
}

export default async function InducteesPage({ searchParams }: InducteesPageProps) {
  const params = await searchParams
  const requestedPage = Number.parseInt(params.page ?? '1', 10)
  const page = Number.isFinite(requestedPage) ? requestedPage : 1

  const { docs, totalDocs, totalPages, page: currentPage } = await getInducteesPage({
    page,
    limit: INDUCTEES_PAGE_SIZE,
  })

  return (
    <Section className="bg-white text-neutral-950">
      <Container className="max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <span className="text-xs font-semibold tracking-[0.3em] text-neutral-600 uppercase">
            Inductees
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
            Hall of Fame Inductees
          </h1>
          <p className="max-w-xl text-pretty leading-relaxed text-neutral-700">
            Distinguished individuals honoured for their contributions to Idoma land
            and beyond — across traditional leadership, academia, public service,
            sports, entertainment, culture, and more.
          </p>
        </div>

        <InducteesGrid
          inductees={docs}
          page={currentPage}
          totalPages={totalPages}
          totalDocs={totalDocs}
        />
      </Container>
    </Section>
  )
}
