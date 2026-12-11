import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProgrammeDetail } from '@/components/programmes/programme-detail'
import { programmeById, programmes } from '@/lib/data'

export function generateStaticParams() {
  return programmes.map((p) => ({ id: p.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: programmeById(id)?.name ?? 'Programme' }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!programmeById(id)) notFound()
  return <ProgrammeDetail id={id} />
}
