import { ParticipantProfile } from '@/components/participants/participant-profile'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ParticipantProfile id={id} />
}
