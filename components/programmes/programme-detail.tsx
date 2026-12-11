'use client'

import Link from 'next/link'
import { Check, UserPlus } from 'lucide-react'
import { useDemoStore } from '@/components/providers/demo-store'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { StatCard } from '@/components/shared/stat-card'
import { EngagementIndicator, StatusBadge } from '@/components/shared/status'
import { buttonVariants } from '@/components/ui/button'
import { attendanceRate, facilitatorById, programmeById, TODAY } from '@/lib/data'
import { formatDate, formatTimeRange } from '@/lib/format'
import { programmeStats } from '@/lib/metrics'
import { cn } from '@/lib/utils'
import { CalendarDays, Layers, UserCheck, Users } from 'lucide-react'

export function ProgrammeDetail({ id }: { id: string }) {
  const { participants, sessions } = useDemoStore()
  const programme = programmeById(id)!
  const facilitator = facilitatorById(programme.facilitatorId)!
  const stats = programmeStats(id, participants)
  const cohort = participants.filter((p) => p.programmeId === id)
  const programmeSessions = sessions.filter((s) => s.programmeId === id && s.sessionNumber > 0)
  const progress = Math.round((programme.sessionsCompleted / programme.sessionsTotal) * 100)
  const nextId = programmeSessions.find((s) => s.status === 'Scheduled' && s.date >= TODAY)?.id

  return (
    <>
      <PageHeader
        back={{ href: '/programmes', label: 'Programmes' }}
        eyebrow={`${programme.format} · ${programme.weekday}s at ${programme.time}`}
        title={programme.name}
        description={programme.description}
        actions={
          <Link href="/participants?new=1" className={buttonVariants({ size: 'lg' })}>
            <UserPlus aria-hidden /> Enrol participant
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Status" value={programme.status} detail={`Started ${formatDate(programme.startDate)}`} icon={Layers} />
        <StatCard label="Participants" value={`${stats.count}`} detail={`Capacity ${programme.capacity}`} icon={Users} />
        <StatCard
          label="Sessions delivered"
          value={`${programme.sessionsCompleted}/${programme.sessionsTotal}`}
          detail={`${progress}% complete`}
          icon={CalendarDays}
        />
        <StatCard
          label="Average attendance"
          value={stats.attendance === null ? '—' : `${stats.attendance}%`}
          detail="Across delivered sessions"
          icon={UserCheck}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Panel title="Session overview" description="Weekly plan for this cohort" className="xl:col-span-2">
          <ol className="relative flex flex-col">
            {programmeSessions.map((s, i) => {
              const done = s.status === 'Completed'
              const isNext = s.id === nextId
              return (
                <li key={s.id} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < programmeSessions.length - 1 && (
                    <span aria-hidden className={cn('absolute top-8 left-3.5 h-[calc(100%-1.5rem)] w-px', done ? 'bg-teal' : 'bg-border')} />
                  )}
                  <span
                    className={cn(
                      'relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                      done && 'bg-teal text-primary-foreground',
                      isNext && 'border-2 border-teal bg-card text-teal',
                      !done && !isNext && 'border bg-card text-muted-foreground',
                    )}
                  >
                    {done ? <Check className="size-3.5" aria-label="Completed" /> : s.sessionNumber}
                  </span>
                  <div className="flex flex-1 flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-foreground">{s.title}</span>
                      {isNext && <StatusBadge status="Upcoming" />}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(s.date, { weekday: 'short', day: 'numeric', month: 'short' })} ·{' '}
                      {formatTimeRange(s.time, s.durationMins)}
                      {done && s.attended !== undefined && ` · ${s.attended}/${s.expected} attended`}
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
        </Panel>

        <div className="flex flex-col gap-6 xl:col-span-3">
          <Panel title="Participants" description={`${cohort.length} enrolled in this cohort`} bodyClassName="px-0 pb-2 md:px-0">
            <ul className="divide-y">
              {cohort.map((p) => {
                const rate = attendanceRate(p)
                return (
                  <li key={p.id}>
                    <Link
                      href={`/participants/${p.id}`}
                      className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-secondary/50 md:px-6"
                    >
                      <PersonAvatar name={p.name} size="sm" />
                      <span className="flex-1 truncate text-sm font-medium text-foreground">{p.name}</span>
                      <span className="hidden sm:block">
                        <EngagementIndicator level={p.engagement} showLabel={false} />
                      </span>
                      <span className="w-12 text-right text-sm text-muted-foreground tabular-nums">
                        {rate === null ? '—' : `${rate}%`}
                      </span>
                      <StatusBadge status={p.status} className="hidden md:inline-flex" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Panel>

          <Panel title="Facilitation">
            <div className="flex items-center gap-3">
              <PersonAvatar name={facilitator.name} />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{facilitator.name}</span>
                <span className="text-xs text-muted-foreground">{facilitator.role}</span>
              </div>
            </div>
            <h3 className="mt-6 text-sm font-medium text-foreground">Intended learning outcomes</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {programme.outcomes.map((o) => (
                <li key={o} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="size-4 text-teal" aria-hidden /> {o}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}
