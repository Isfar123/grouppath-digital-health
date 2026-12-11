'use client'

import { useMemo, useState } from 'react'
import { CalendarCheck, Download, FileText, Gauge, Sparkles, UserCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useDemoStore } from '@/components/providers/demo-store'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { SimpleSelect } from '@/components/shared/simple-select'
import { StatCard } from '@/components/shared/stat-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { programmes, TODAY } from '@/lib/data'
import { formatDate } from '@/lib/format'
import { COMPLETION_THRESHOLD, computeOutcomes, downloadCsv, EARLIEST, rangeOptions, resolveRange, type RangePreset } from '@/lib/outcomes'
import { CohortTable } from './cohort-table'
import { AttendanceTrendChart, CohortComparisonChart, EngagementChart } from './outcomes-charts'
import { OutcomesReport } from './outcomes-report'

const programmeOptions = [{ value: 'all', label: 'All programmes' }, ...programmes.map((p) => ({ value: p.id, label: p.name }))]

export function OutcomesView() {
  const { participants } = useDemoStore()
  const [preset, setPreset] = useState<RangePreset>('12w')
  const [custom, setCustom] = useState({ from: EARLIEST, to: TODAY })
  const [programme, setProgramme] = useState('all')
  const [reportMode, setReportMode] = useState(false)

  const range = resolveRange(preset, custom)
  const programmeIds = useMemo(() => (programme === 'all' ? programmes.map((p) => p.id) : [programme]), [programme])
  const data = useMemo(() => computeOutcomes(participants, range, programmeIds), [participants, range.from, range.to, programmeIds]) // eslint-disable-line react-hooks/exhaustive-deps
  const programmeLabel = programmeOptions.find((o) => o.value === programme)?.label ?? 'All programmes'
  const rangeInvalid = range.from > range.to

  const exportCohorts = () => {
    downloadCsv(`grouppath-outcomes-${range.from}-to-${range.to}.csv`, [
      ['GroupPath outcomes export (fictional demo data)'],
      ['Period', range.from, range.to],
      ['Programmes', programmeLabel],
      [],
      ['Cohort', 'Participants', 'Sessions delivered', 'Attendance %', 'Completion %', 'High engagement %', 'Engagement high', 'Engagement medium', 'Engagement low', 'Withdrawn', 'Feedback /5'],
      ...data.cohorts.map((c) => [
        c.name, c.participants, c.sessions, c.attendance, c.completion, c.highEngagement,
        c.engagement.High, c.engagement.Medium, c.engagement.Low, c.withdrawn, c.feedback,
      ]),
    ])
    toast('CSV exported', { description: `${data.cohorts.length} cohorts · ${formatDate(range.from)} – ${formatDate(range.to)}` })
  }

  const exportWeekly = () => {
    const ids = programmeIds.filter((id) => data.weekly.some((w) => w[id] !== null))
    downloadCsv(`grouppath-weekly-attendance-${range.from}-to-${range.to}.csv`, [
      ['Week commencing', 'All selected %', ...ids.map((id) => `${programmes.find((p) => p.id === id)?.name} %`)],
      ...data.weekly.map((w) => [w.week, w.overall, ...ids.map((id) => w[id])]),
    ])
    toast('Weekly attendance exported')
  }

  if (reportMode) {
    return (
      <OutcomesReport
        data={data}
        range={range}
        programmeLabel={programmeLabel}
        programmeIds={programmeIds}
        onClose={() => setReportMode(false)}
      />
    )
  }

  const { kpis } = data

  return (
    <>
      <PageHeader
        eyebrow="Insights"
        title="Outcomes Analytics"
        description="Attendance, completion and engagement across cohorts for a chosen period. All figures are fictional demonstration data."
        actions={
          <>
            <Button variant="outline" size="lg" onClick={exportCohorts}>
              <Download aria-hidden /> Export CSV
            </Button>
            <Button size="lg" onClick={() => setReportMode(true)}>
              <FileText aria-hidden /> Report view
            </Button>
          </>
        }
      />

      <section
        aria-label="Filters"
        className="mb-6 flex flex-col gap-4 rounded-2xl border bg-card p-4 md:flex-row md:flex-wrap md:items-end"
      >
        <div className="flex flex-col gap-1.5 md:w-48">
          <Label htmlFor="outcomes-range">Date range</Label>
          <SimpleSelect id="outcomes-range" value={preset} onChange={(v) => setPreset((v || '12w') as RangePreset)} options={rangeOptions} />
        </div>
        {preset === 'custom' && (
          <>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="outcomes-from">From</Label>
              <Input id="outcomes-from" type="date" min={EARLIEST} max={TODAY} value={custom.from} aria-invalid={rangeInvalid || undefined}
                onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="outcomes-to">To</Label>
              <Input id="outcomes-to" type="date" min={EARLIEST} max={TODAY} value={custom.to} aria-invalid={rangeInvalid || undefined}
                onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} />
            </div>
          </>
        )}
        <div className="flex flex-col gap-1.5 md:w-64">
          <Label htmlFor="outcomes-programme">Programme</Label>
          <SimpleSelect id="outcomes-programme" value={programme} onChange={(v) => setProgramme(v || 'all')} options={programmeOptions} />
        </div>
        <p className="text-sm text-muted-foreground md:ml-auto md:pb-2" aria-live="polite">
          {rangeInvalid ? (
            <span className="text-destructive">The start date must be before the end date.</span>
          ) : (
            <>Showing {formatDate(range.from)} – {formatDate(range.to)}</>
          )}
        </p>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Attendance rate" value={kpis.attendance === null ? '—' : `${kpis.attendance}%`} icon={UserCheck} detail="Attended of expected attendances" />
        <StatCard label="Completion rate" value={kpis.completion === null ? '—' : `${kpis.completion}%`} icon={Gauge} detail={`Participants attending ${COMPLETION_THRESHOLD * 100}%+ of sessions`} />
        <StatCard label="High engagement" value={`${kpis.highEngagement}%`} icon={Sparkles} detail={`${kpis.participants} current participants`} />
        <StatCard label="Sessions delivered" value={`${kpis.sessions}`} icon={CalendarCheck} detail={`${kpis.withdrawn} withdrawals in scope`} />
      </div>

      <Panel
        title="Weekly attendance by cohort"
        description="Share of expected participants attending, by week commencing. Dashed line marks the 80% service target."
        className="mt-6"
        action={
          <Button variant="ghost" size="sm" onClick={exportWeekly}>
            <Download aria-hidden /> CSV
          </Button>
        }
      >
        <AttendanceTrendChart data={data.weekly} programmeIds={programmeIds} />
      </Panel>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Attendance and completion" description={`Cohort comparison. Dashed line marks the ${COMPLETION_THRESHOLD * 100}% completion threshold.`}>
          <CohortComparisonChart cohorts={data.cohorts} />
        </Panel>
        <Panel title="Participant engagement" description="Facilitator-rated engagement of current participants, by cohort">
          <EngagementChart cohorts={data.cohorts} />
        </Panel>
      </div>

      <Panel title="Cohort comparison" description="Select a cohort to open its programme page." className="mt-6" bodyClassName="px-0 md:px-0">
        <CohortTable cohorts={data.cohorts} />
      </Panel>
    </>
  )
}
