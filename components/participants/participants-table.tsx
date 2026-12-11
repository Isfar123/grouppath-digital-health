'use client'

import Link from 'next/link'
import { ChevronRight, SearchX } from 'lucide-react'
import { EngagementIndicator, MeterBar, StatusBadge } from '@/components/shared/status'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { attendanceRate, programmeById, type Participant } from '@/lib/data'
import { formatDate } from '@/lib/format'

export function ParticipantsTable({ participants }: { participants: Participant[] }) {
  if (!participants.length) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border bg-card px-6 py-16 text-center">
        <SearchX className="size-8 text-muted-foreground" aria-hidden />
        <p className="font-medium text-foreground">No participants match these filters</p>
        <p className="text-sm text-muted-foreground">Try a different search term or clear the filters.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_rgba(19,40,74,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b bg-secondary/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-5 py-3 font-medium">Participant</th>
              <th scope="col" className="px-5 py-3 font-medium">Programme</th>
              <th scope="col" className="px-5 py-3 font-medium">Enrolled</th>
              <th scope="col" className="px-5 py-3 font-medium">Attendance</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 font-medium">Engagement</th>
              <th scope="col" className="w-10 px-5 py-3"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {participants.map((p) => {
              const rate = attendanceRate(p)
              return (
                <tr key={p.id} className="group relative transition-colors hover:bg-secondary/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <PersonAvatar name={p.name} />
                      <div className="flex flex-col">
                        <Link
                          href={`/participants/${p.id}`}
                          className="font-medium text-foreground after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                        >
                          {p.name}
                        </Link>
                        <span className="text-xs text-muted-foreground">{p.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-foreground">{programmeById(p.programmeId)?.name}</td>
                  <td className="px-5 py-3.5 text-muted-foreground tabular-nums">{formatDate(p.enrolledOn)}</td>
                  <td className="px-5 py-3.5">
                    {rate === null ? (
                      <span className="text-muted-foreground">Not started</span>
                    ) : (
                      <div className="flex items-center gap-3">
                        <MeterBar value={rate} className="w-20" tone={rate < 60 ? 'navy' : 'teal'} />
                        <span className="w-9 font-medium text-foreground tabular-nums">{rate}%</span>
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <EngagementIndicator level={p.engagement} />
                  </td>
                  <td className="px-5 py-3.5">
                    <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground" aria-hidden />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
