'use client'

import { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Plus, Search, X } from 'lucide-react'
import { useDemoStore } from '@/components/providers/demo-store'
import { PageHeader } from '@/components/shared/page-header'
import { SimpleSelect } from '@/components/shared/simple-select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { programmes, type ParticipantStatus } from '@/lib/data'
import { ParticipantsTable } from './participants-table'
import { AddParticipantDialog } from './add-participant-dialog'

const statuses: ParticipantStatus[] = ['Active', 'At risk', 'Paused', 'Completed', 'Withdrawn']

const programmeOptions = [
  { value: 'all', label: 'All programmes' },
  ...programmes.map((p) => ({ value: p.id, label: p.name })),
]
const statusOptions = [{ value: 'all', label: 'All statuses' }, ...statuses.map((s) => ({ value: s, label: s }))]

export function ParticipantsView() {
  const { participants } = useDemoStore()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [programme, setProgramme] = useState(searchParams.get('programme') ?? 'all')
  const [status, setStatus] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(searchParams.get('new') === '1')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return participants.filter(
      (p) =>
        (programme === 'all' || p.programmeId === programme) &&
        (status === 'all' || p.status === status) &&
        (!q || p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)),
    )
  }, [participants, query, programme, status])

  const hasFilters = query || programme !== 'all' || status !== 'all'

  const handleOpenChange = (open: boolean) => {
    setDialogOpen(open)
    if (!open && searchParams.get('new')) router.replace('/participants')
  }

  return (
    <>
      <PageHeader
        title="Participants"
        description="Everyone enrolled across your group programmes, with attendance and engagement at a glance."
        actions={
          <Button size="lg" onClick={() => setDialogOpen(true)}>
            <Plus aria-hidden /> Add participant
          </Button>
        }
      />

      <div className="flex flex-col gap-3 pb-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search participants"
            className="h-10 bg-card pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 md:flex">
          <SimpleSelect
            value={programme}
            onChange={setProgramme}
            options={programmeOptions}
            ariaLabel="Filter by programme"
            className="h-10 bg-card md:w-56"
          />
          <SimpleSelect
            value={status}
            onChange={setStatus}
            options={statusOptions}
            ariaLabel="Filter by status"
            className="h-10 bg-card md:w-44"
          />
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setQuery('')
              setProgramme('all')
              setStatus('all')
            }}
          >
            <X aria-hidden /> Clear
          </Button>
        )}
      </div>

      <p className="pb-3 text-sm text-muted-foreground" aria-live="polite">
        Showing {filtered.length} of {participants.length} participants
      </p>

      <ParticipantsTable participants={filtered} />

      <AddParticipantDialog open={dialogOpen} onOpenChange={handleOpenChange} />
    </>
  )
}
