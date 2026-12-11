import type { Metadata } from 'next'
import { ProgrammesView } from '@/components/programmes/programmes-view'

export const metadata: Metadata = { title: 'Programmes' }

export default function Page() {
  return <ProgrammesView />
}
