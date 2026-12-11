'use client'

import { useMemo, useState } from 'react'
import { CalendarX, Clock, MapPin, Pencil, Plus, Video } from 'lucide-react'
import { useDemoStore } from '@/components/providers/demo-store'
import { PageHeader } from '@/components/shared/page-header'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { SimpleSelect } from '@/components/shared/simple-select'
import { StatusBadge } from '@/components/shared/status'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { facilitatorById, programmeById, programmes, TODAY, type Session } from '@/lib/data'
import { formatDate, formatTimeRange } from '@/lib/format'
import { cn } from '@/lib/utils'
import { SessionDialog } from './session-dialog'

type View = 'upcoming' | 'past' | 'all'

const programmeOptions = [
  { value: 'all', label: 'All programmes' },
  ...programmes.map((p) => ({ value: p.id, label: p.name })),
]

export function SessionsView() {
  const { sessions } = useDemoStore()
  const [view, setView] = useState<View>('upcoming')
  const [programme, setProgramme] = useState('all')
  const [editing, setEditing] = useState<Session | null>(null)
  const [open, setOpen] = useState(false)

  const groups = useMemo(() => {
    const list = sessions.filter((s) => {
      if (programme !== 'all' && s.programmeId !== programme) return false
      if (view === 'upcoming') return s.date >= TODAY && s.status !== 'Completed'
      if (view === 'past') return s.date < TODAY || s.status === 'Completed'
      return true
    })
    if (view === 'past') list.reverse()
    const map = new Map<string, Session[]>()
    for (const s of list) map.set(s.date, [...(map.get(s.date) ?? []), s])
    return [...map.entries()]
  }, [sessions, view, programme])

  const openEditor = (s: Session | null) => {
    setEditing(s)
    setOpen(true)
  }

  return (
    <>
      <PageHeader
        title="Sessions"
        description="Plan, reschedule and record attendance for every group session."
        actions={
          <Button size="lg" onClick={() => openEditor(null)}>
            <Plus aria-hidden /> New session
          </Button>
        }
      />

      <div className="flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={view} onValueChange={(v) => setView(v as View)}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
        <SimpleSelect
          value={programme}
          onChange={setProgramme}
          options={programmeOptions}
          ariaLabel="Filter by programme"
          className="h-10 bg-card sm:w-60"
        />
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border bg-card px-6 py-16 text-center">
          <CalendarX className="size-8 text-muted-foreground" aria-hidden />
          <p className="font-medium text-foreground">No sessions to show</p>
          <p className="text-sm text-muted-foreground">Try another programme or create a new session.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map(([date, items]) => (
            <section key={date} aria-labelledby={`d-${date}`} className="grid grid-cols-1 gap-3 md:grid-cols-[9rem_1fr] md:gap-6">
              <h2 id={`d-${date}`} className="flex items-baseline gap-2 md:flex-col md:gap-0 md:pt-4">
                <span className="text-sm font-semibold text-foreground">
                  {formatDate(date, { weekday: 'long' })}
                  {date === TODAY && <span className="ml-2 text-xs font-medium text-teal">Today</span>}
                </span>
                <span className="text-sm text-muted-foreground">{formatDate(date, { day: 'numeric', month: 'long' })}</span>
              </h2>
              <ul className="flex flex-col gap-3">
                {items.map((s) => (
                  <SessionRow key={s.id} session={s} onEdit={() => openEditor(s)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <SessionDialog open={open} onOpenChange={setOpen} session={editing} />
    </>
  )
}

function SessionRow({ session: s, onEdit }: { session: Session; onEdit: () => void }) {
  const programme = programmeById(s.programmeId)
  const facilitator = facilitatorById(s.facilitatorId)
  const LocationIcon = s.format === 'Online' ? Video : MapPin
  const rate = s.attended !== undefined && s.expected ? Math.round((s.attended / s.expected) * 100) : null
  return (
    <li
      className={cn(
        'flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-[0_1px_2px_rgba(19,40,74,0.04)] md:flex-row md:items-center md:p-5',
        s.status === 'Cancelled' && 'opacity-70',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium tracking-wide text-teal uppercase">
            {programme?.shortName}
            {s.sessionNumber > 0 && ` · Session ${s.sessionNumber}`}
          </span>
          <StatusBadge status={s.status} />
        </div>
        <h3 className={cn('font-semibold text-foreground', s.status === 'Cancelled' && 'line-through')}>{s.title}</h3>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden /> {formatTimeRange(s.time, s.durationMins)}
          </span>
          <span className="flex items-center gap-1.5">
            <LocationIcon className="size-3.5" aria-hidden /> {s.location}
          </span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-6 md:justify-end">
        {facilitator && (
          <div className="flex items-center gap-2">
            <PersonAvatar name={facilitator.name} size="sm" />
            <span className="text-sm text-foreground">{facilitator.name}</span>
          </div>
        )}
        <div className="w-24 text-right">
          <span className="block text-sm font-semibold text-foreground tabular-nums">
            {s.attended !== undefined ? `${s.attended}/${s.expected}` : s.expected}
          </span>
          <span className="text-xs text-muted-foreground">{rate !== null ? `${rate}% attended` : 'expected'}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Edit ${s.title}`}>
          <Pencil aria-hidden />
        </Button>
      </div>
    </li>
  )
}
