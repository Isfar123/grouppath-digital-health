import Link from 'next/link'
import { MapPin, Video } from 'lucide-react'
import { Panel } from '@/components/shared/panel'
import { facilitatorById, programmeById, type Session } from '@/lib/data'
import { formatDate, formatTimeRange } from '@/lib/format'

export function UpcomingSessions({ sessions }: { sessions: Session[] }) {
  return (
    <Panel
      title="Upcoming sessions"
      description="Next scheduled group sessions"
      action={
        <Link href="/sessions" className="text-sm font-medium text-teal hover:underline">
          View all
        </Link>
      }
      bodyClassName="pt-4"
    >
      <ul className="flex flex-col divide-y">
        {sessions.map((s) => {
          const programme = programmeById(s.programmeId)
          const Icon = s.format === 'Online' ? Video : MapPin
          return (
            <li key={s.id} className="flex items-start gap-4 py-3 first:pt-0 last:pb-0">
              <div className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-secondary py-1.5">
                <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {formatDate(s.date, { month: 'short' })}
                </span>
                <span className="text-lg leading-tight font-semibold text-foreground tabular-nums">
                  {formatDate(s.date, { day: 'numeric' })}
                </span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="truncate text-sm font-medium text-foreground">{s.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {programme?.name} · {formatTimeRange(s.time, s.durationMins)}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon className="size-3.5" aria-hidden />
                  {facilitatorById(s.facilitatorId)?.name} · {s.expected} expected
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
