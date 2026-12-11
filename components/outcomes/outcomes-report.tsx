'use client'

import { ArrowLeft, Printer } from 'lucide-react'
import { Logo } from '@/components/app-shell/logo'
import { Button } from '@/components/ui/button'
import { TODAY } from '@/lib/data'
import { formatDate } from '@/lib/format'
import { COMPLETION_THRESHOLD, type computeOutcomes } from '@/lib/outcomes'
import { CohortTable } from './cohort-table'
import { AttendanceTrendChart, CohortComparisonChart } from './outcomes-charts'

export function OutcomesReport({
  data,
  range,
  programmeLabel,
  programmeIds,
  onClose,
}: {
  data: ReturnType<typeof computeOutcomes>
  range: { from: string; to: string }
  programmeLabel: string
  programmeIds: string[]
  onClose: () => void
}) {
  const { kpis, cohorts, weekly } = data
  const summary = [
    { label: 'Attendance rate', value: kpis.attendance === null ? '—' : `${kpis.attendance}%` },
    { label: 'Completion rate', value: kpis.completion === null ? '—' : `${kpis.completion}%` },
    { label: 'High engagement', value: `${kpis.highEngagement}%` },
    { label: 'Sessions delivered', value: `${kpis.sessions}` },
    { label: 'Current participants', value: `${kpis.participants}` },
    { label: 'Withdrawals', value: `${kpis.withdrawn}` },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button variant="outline" size="lg" onClick={onClose}>
          <ArrowLeft aria-hidden /> Back to dashboard
        </Button>
        <Button size="lg" onClick={() => window.print()}>
          <Printer aria-hidden /> Print or save as PDF
        </Button>
      </div>

      <article className="mx-auto flex w-full max-w-4xl flex-col gap-8 rounded-2xl border bg-card p-6 text-card-foreground md:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0">
        <header className="flex flex-col gap-6 border-b pb-6">
          <div className="flex items-center justify-between gap-4 rounded-xl bg-sidebar px-4 py-3 print:bg-transparent print:px-0">
            <div className="text-sidebar-foreground print:text-foreground">
              <Logo />
            </div>
            <p className="text-xs text-sidebar-muted print:text-muted-foreground">Generated {formatDate(TODAY)}</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-widest text-teal uppercase">Outcomes report</p>
            <h1 className="text-2xl font-semibold tracking-tight text-balance text-foreground">Programme performance summary</h1>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
              <div className="flex gap-2">
                <dt className="text-muted-foreground">Period</dt>
                <dd className="font-medium text-foreground">
                  {formatDate(range.from)} – {formatDate(range.to)}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-muted-foreground">Programmes</dt>
                <dd className="font-medium text-foreground">{programmeLabel}</dd>
              </div>
            </dl>
          </div>
        </header>

        <section aria-labelledby="report-summary" className="flex flex-col gap-3">
          <h2 id="report-summary" className="text-base font-semibold text-foreground">Key figures</h2>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3">
            {summary.map((s) => (
              <div key={s.label} className="flex flex-col gap-1 bg-card p-4">
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
                <dd className="text-xl font-semibold text-foreground tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="report-trend" className="flex break-inside-avoid flex-col gap-3">
          <h2 id="report-trend" className="text-base font-semibold text-foreground">Weekly attendance by cohort</h2>
          <AttendanceTrendChart data={weekly} programmeIds={programmeIds} animate={false} />
        </section>

        <section aria-labelledby="report-compare" className="flex break-inside-avoid flex-col gap-3">
          <h2 id="report-compare" className="text-base font-semibold text-foreground">Attendance and completion by cohort</h2>
          <CohortComparisonChart cohorts={cohorts} animate={false} />
        </section>

        <section aria-labelledby="report-table" className="flex break-inside-avoid flex-col gap-3">
          <h2 id="report-table" className="text-base font-semibold text-foreground">Cohort comparison</h2>
          <div className="-mx-6 md:-mx-10 print:mx-0">
            <CohortTable cohorts={cohorts} printable />
          </div>
        </section>

        <footer className="flex flex-col gap-2 border-t pt-6 text-xs leading-relaxed text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Method.</span> Attendance is attended sessions divided by expected
            attendances in the period. Completion is the share of participants attending at least{' '}
            {COMPLETION_THRESHOLD * 100}% of their sessions in the period; withdrawn participants count as not completing.
            Engagement is facilitator-rated.
          </p>
          <p>
            All people and figures in this report are fictional demonstration data generated for a software portfolio. This
            report is not clinically validated and must not be used for service or care decisions.
          </p>
        </footer>
      </article>
    </div>
  )
}
