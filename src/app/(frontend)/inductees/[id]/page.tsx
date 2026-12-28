import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { InducteeMagazine } from '@/components/inductee-magazine'
import { getInducteeById } from '@/functions/frontend.functions'

export const dynamic = 'force-dynamic'

type InducteeProfilePageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: InducteeProfilePageProps): Promise<Metadata> {
  const { id } = await params
  const inductee = await getInducteeById(id)
  if (!inductee) {
    return { title: 'Inductee – Idoma Hall of Fame' }
  }

  return {
    title: `${inductee.name} – Idoma Hall of Fame`,
    description: inductee.shortDescription,
  }
}

export default async function InducteeProfilePage({ params }: InducteeProfilePageProps) {
  const { id } = await params
  const inductee = await getInducteeById(id)
  if (!inductee) notFound()

  return <InducteeMagazine inductee={inductee} />
}
