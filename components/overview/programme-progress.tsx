import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { MeterBar, StatusBadge } from '@/components/shared/status'
import { facilitatorById, programmes, type Participant } from '@/lib/data'
import { programmeStats } from '@/lib/metrics'

export function ProgrammeProgress({ participants }: { participants: Participant[] }) {
  const active = programmes.filter((p) => p.status === 'Active')
  return (
    <section aria-labelledby="programme-progress-heading" className="flex flex-col gap-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 id="programme-progress-heading" className="text-base font-semibold text-foreground">
            Programme progress
          </h2>
          <p className="text-sm text-muted-foreground">Active cohorts and how far through they are</p>
        </div>
        <Link href="/programmes" className="text-sm font-medium text-teal hover:underline">
          All programmes
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {active.map((p) => {
          const stats = programmeStats(p.id, participants)
          const progress = Math.round((p.sessionsCompleted / p.sessionsTotal) * 100)
          return (
            <Link
              key={p.id}
              href={`/programmes/${p.id}`}
              className="group flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-[0_1px_2px_rgba(19,40,74,0.04)] transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <div className="flex items-start justify-between gap-2">
                <StatusBadge status={p.status} />
                <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold text-foreground text-balance">{p.name}</h3>
                <p className="text-xs text-muted-foreground">{facilitatorById(p.facilitatorId)?.name}</p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    Session {p.sessionsCompleted} of {p.sessionsTotal}
                  </span>
                  <span className="font-medium text-foreground tabular-nums">{progress}%</span>
                </div>
                <MeterBar value={progress} />
              </div>
              <dl className="grid grid-cols-2 gap-2 border-t pt-4 text-xs">
                <div>
                  <dt className="text-muted-foreground">Participants</dt>
                  <dd className="text-sm font-semibold text-foreground tabular-nums">{stats.count}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Attendance</dt>
                  <dd className="text-sm font-semibold text-foreground tabular-nums">
                    {stats.attendance === null ? '—' : `${stats.attendance}%`}
                  </dd>
                </div>
              </dl>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
