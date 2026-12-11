'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CalendarDays, MapPin, Users, Video } from 'lucide-react'
import { useDemoStore } from '@/components/providers/demo-store'
import { PageHeader } from '@/components/shared/page-header'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { MeterBar, StatusBadge } from '@/components/shared/status'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { facilitatorById, programmes, type ProgrammeStatus } from '@/lib/data'
import { programmeStats } from '@/lib/metrics'

const filters: ('All' | ProgrammeStatus)[] = ['All', 'Active', 'Enrolling', 'Completed']

export function ProgrammesView() {
  const { participants } = useDemoStore()
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const list = programmes.filter((p) => filter === 'All' || p.status === filter)

  return (
    <>
      <PageHeader
        title="Programmes"
        description="Structured group courses you and your team deliver. Content is illustrative and not clinically validated."
      />
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)} className="pb-6">
        <TabsList>
          {filters.map((f) => (
            <TabsTrigger key={f} value={f}>
              {f}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {list.map((p) => {
          const facilitator = facilitatorById(p.facilitatorId)!
          const stats = programmeStats(p.id, participants)
          const progress = Math.round((p.sessionsCompleted / p.sessionsTotal) * 100)
          const FormatIcon = p.format === 'Online' ? Video : MapPin
          return (
            <Link
              key={p.id}
              href={`/programmes/${p.id}`}
              className="group flex flex-col gap-5 rounded-2xl border bg-card p-6 shadow-[0_1px_2px_rgba(19,40,74,0.04)] transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <h2 className="text-lg font-semibold text-foreground group-hover:underline">{p.name}</h2>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" aria-hidden /> {p.weekday}s · {p.time}
                    <span aria-hidden>·</span>
                    <FormatIcon className="size-3.5" aria-hidden /> {p.format}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{p.description}</p>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Completion</span>
                  <span className="font-medium text-foreground tabular-nums">{progress}%</span>
                </div>
                <MeterBar value={progress} />
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                <div className="flex items-center gap-2.5">
                  <PersonAvatar name={facilitator.name} size="sm" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">{facilitator.name}</span>
                    <span className="text-xs text-muted-foreground">{facilitator.role}</span>
                  </div>
                </div>
                <dl className="flex gap-6 text-sm">
                  <div className="flex flex-col items-end">
                    <dt className="text-xs text-muted-foreground">Participants</dt>
                    <dd className="flex items-center gap-1 font-semibold text-foreground tabular-nums">
                      <Users className="size-3.5 text-muted-foreground" aria-hidden />
                      {stats.count}/{p.capacity}
                    </dd>
                  </div>
                  <div className="flex flex-col items-end">
                    <dt className="text-xs text-muted-foreground">Sessions</dt>
                    <dd className="font-semibold text-foreground tabular-nums">
                      {p.sessionsCompleted}/{p.sessionsTotal}
                    </dd>
                  </div>
                </dl>
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}
