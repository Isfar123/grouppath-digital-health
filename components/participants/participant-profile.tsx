'use client'

import Link from 'next/link'
import { CalendarDays, Check, Mail, UserRound, X } from 'lucide-react'
import { toast } from 'sonner'
import { useDemoStore } from '@/components/providers/demo-store'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { EngagementIndicator, MeterBar, StatusBadge } from '@/components/shared/status'
import { Button, buttonVariants } from '@/components/ui/button'
import { attendanceRate, facilitatorById, programmeById, TODAY } from '@/lib/data'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

export function ParticipantProfile({ id }: { id: string }) {
  const { participants, sessions } = useDemoStore()
  const participant = participants.find((p) => p.id === id)

  if (!participant) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <UserRound className="size-10 text-muted-foreground" aria-hidden />
        <h1 className="text-xl font-semibold text-foreground">Participant not found</h1>
        <p className="text-muted-foreground">They may have been added in a previous session of this demo.</p>
        <Link href="/participants" className={buttonVariants({ variant: 'outline' })}>
          Back to participants
        </Link>
      </div>
    )
  }

  const programme = programmeById(participant.programmeId)!
  const facilitator = facilitatorById(programme.facilitatorId)
  const rate = attendanceRate(participant)
  const attended = participant.attendanceHistory.filter((h) => h.attended).length
  const progress = Math.round((programme.sessionsCompleted / programme.sessionsTotal) * 100)
  const programmeSessions = sessions.filter((s) => s.programmeId === programme.id && s.sessionNumber > 0)
  const nextSession = programmeSessions.find((s) => s.status === 'Scheduled' && s.date >= TODAY)

  return (
    <>
      <PageHeader
        back={{ href: '/participants', label: 'Participants' }}
        title={participant.name}
        description={`Participant ID ${participant.id.toUpperCase()} · Enrolled ${formatDate(participant.enrolledOn)}`}
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => toast('Messaging is disabled in this demonstrator.')}>
              <Mail aria-hidden /> Message
            </Button>
            <Button size="lg" onClick={() => toast.success('Check-in reminder added to your tasks.')}>
              Schedule check-in
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6">
          <Panel>
            <div className="flex items-center gap-4">
              <PersonAvatar name={participant.name} size="lg" />
              <div className="flex flex-col gap-1.5">
                <StatusBadge status={participant.status} className="w-fit" />
                <a href={`mailto:${participant.email}`} className="text-sm text-muted-foreground hover:text-foreground">
                  {participant.email}
                </a>
              </div>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t pt-6">
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Attendance</dt>
                <dd className="text-2xl font-semibold text-foreground tabular-nums">{rate === null ? '—' : `${rate}%`}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Sessions attended</dt>
                <dd className="text-2xl font-semibold text-foreground tabular-nums">
                  {attended}
                  <span className="text-base font-normal text-muted-foreground">/{participant.attendanceHistory.length}</span>
                </dd>
              </div>
              <div className="col-span-2 flex flex-col gap-1.5">
                <dt className="text-xs text-muted-foreground">Engagement</dt>
                <dd>
                  <EngagementIndicator level={participant.engagement} />
                </dd>
              </div>
            </dl>
          </Panel>

          <Panel title="Programme progress">
            <Link href={`/programmes/${programme.id}`} className="font-medium text-foreground hover:underline">
              {programme.name}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">
              {facilitator?.name} · {programme.weekday}s at {programme.time} · {programme.format}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Session {programme.sessionsCompleted} of {programme.sessionsTotal}
                </span>
                <span className="font-medium text-foreground tabular-nums">{progress}%</span>
              </div>
              <MeterBar value={progress} />
            </div>
            {nextSession && (
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-secondary p-3 text-sm">
                <CalendarDays className="size-4 text-teal" aria-hidden />
                <span className="text-foreground">
                  Next: <span className="font-medium">{nextSession.title}</span> ·{' '}
                  {formatDate(nextSession.date, { weekday: 'short', day: 'numeric', month: 'short' })}
                </span>
              </div>
            )}
            <ul className="mt-5 flex flex-col gap-2">
              {programme.outcomes.map((o) => (
                <li key={o} className="flex items-center gap-2 text-sm text-foreground">
                  <Check className="size-4 text-teal" aria-hidden /> {o}
                </li>
              ))}
            </ul>
          </Panel>

          {participant.notes && (
            <Panel title="Facilitator notes">
              <p className="text-sm leading-relaxed text-foreground">{participant.notes}</p>
            </Panel>
          )}
        </div>

        <Panel
          title="Attendance history"
          description="Session-by-session record for this cohort"
          className="xl:col-span-2"
        >
          <ol className="flex flex-col gap-2">
            {programmeSessions.map((s) => {
              const record = participant.attendanceHistory.find((h) => h.sessionNumber === s.sessionNumber)
              const state = record ? (record.attended ? 'Attended' : 'Missed') : 'Upcoming'
              return (
                <li key={s.id} className="flex items-center gap-4 rounded-xl border p-3.5">
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
                      state === 'Attended' && 'bg-teal-soft text-accent-foreground',
                      state === 'Missed' && 'bg-warning-soft text-warning',
                      state === 'Upcoming' && 'bg-secondary text-muted-foreground',
                    )}
                  >
                    {s.sessionNumber}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium text-foreground">{s.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(s.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {s.time}
                    </span>
                  </div>
                  <span
                    className={cn(
                      'flex items-center gap-1.5 text-sm font-medium',
                      state === 'Attended' && 'text-teal',
                      state === 'Missed' && 'text-warning',
                      state === 'Upcoming' && 'text-muted-foreground',
                    )}
                  >
                    {state === 'Attended' && <Check className="size-4" aria-hidden />}
                    {state === 'Missed' && <X className="size-4" aria-hidden />}
                    {state}
                  </span>
                </li>
              )
            })}
          </ol>
        </Panel>
      </div>
    </>
  )
}
