import type { Metadata } from 'next'
import { SessionsView } from '@/components/sessions/sessions-view'

export const metadata: Metadata = { title: 'Sessions' }

export default function Page() {
  return <SessionsView />
}
