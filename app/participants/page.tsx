import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ParticipantsView } from '@/components/participants/participants-view'

export const metadata: Metadata = { title: 'Participants' }

export default function Page() {
  return (
    <Suspense>
      <ParticipantsView />
    </Suspense>
  )
}
