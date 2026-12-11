import Link from 'next/link'
import { MeterBar } from '@/components/shared/status'
import type { CohortRow } from '@/lib/outcomes'
import { cn } from '@/lib/utils'

const pct = (v: number | null) => (v === null ? '—' : `${v}%`)

export function CohortTable({ cohorts, printable = false }: { cohorts: CohortRow[]; printable?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <caption className="sr-only">Cohort comparison for the selected period</caption>
        <thead>
          <tr className="border-y bg-secondary/50 text-left text-xs tracking-wide text-muted-foreground uppercase">
            <th scope="col" className="px-6 py-3 font-medium">Cohort</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Participants</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Sessions</th>
            <th scope="col" className="px-4 py-3 font-medium">Attendance</th>
            <th scope="col" className="px-4 py-3 font-medium">Completion</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">High engagement</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Withdrawn</th>
            <th scope="col" className="px-6 py-3 text-right font-medium">Feedback</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {cohorts.map((c) => (
            <tr key={c.id} className={cn(c.sessions === 0 && 'text-muted-foreground')}>
              <th scope="row" className="px-6 py-3.5 text-left font-medium text-foreground">
                {printable ? c.name : (
                  <Link href={`/programmes/${c.id}`} className="hover:text-teal hover:underline">
                    {c.name}
                  </Link>
                )}
              </th>
              <td className="px-4 py-3.5 text-right tabular-nums">{c.participants}</td>
              <td className="px-4 py-3.5 text-right tabular-nums">{c.sessions}</td>
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  {!printable && <MeterBar value={c.attendance ?? 0} className="w-20" />}
                  <span className="tabular-nums">{pct(c.attendance)}</span>
                </div>
              </td>
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  {!printable && <MeterBar value={c.completion ?? 0} tone="navy" className="w-20" />}
                  <span className="tabular-nums">{pct(c.completion)}</span>
                </div>
              </td>
              <td className="px-4 py-3.5 text-right tabular-nums">{c.participants ? `${c.highEngagement}%` : '—'}</td>
              <td className="px-4 py-3.5 text-right tabular-nums">{c.withdrawn}</td>
              <td className="px-6 py-3.5 text-right tabular-nums">{c.feedback ? `${c.feedback}/5` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
