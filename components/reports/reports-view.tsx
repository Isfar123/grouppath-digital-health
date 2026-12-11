'use client'

import { Download, FileBarChart, FileSpreadsheet, FileText } from 'lucide-react'
import { useDemoStore } from '@/components/providers/demo-store'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { Button } from '@/components/ui/button'
import { attendanceRate, programmeById, programmes } from '@/lib/data'
import { formatDate } from '@/lib/format'
import { computeOverview, programmeStats } from '@/lib/metrics'

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const csvCell = (v: string | number) => {
  const s = String(v)
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

const pastReports = [
  { title: 'November programme summary', date: '2026-12-01', size: '84 KB' },
  { title: 'Q3 attendance and outcomes', date: '2026-10-03', size: '212 KB' },
  { title: 'October programme summary', date: '2026-11-01', size: '79 KB' },
]

export function ReportsView() {
  const { participants, sessions } = useDemoStore()

  const exportParticipants = () => {
    const rows = [
      ['Name', 'Email', 'Programme', 'Status', 'Engagement', 'Attendance %', 'Enrolled'],
      ...participants.map((p) => [
        p.name,
        p.email,
        programmeById(p.programmeId)?.name ?? '',
        p.status,
        p.engagement,
        attendanceRate(p) ?? '',
        p.enrolledOn,
      ]),
    ]
    download('calmpath-participants-demo.csv', rows.map((r) => r.map(csvCell).join(',')).join('\n'), 'text/csv')
  }

  const exportSessions = () => {
    const rows = [
      ['Date', 'Time', 'Programme', 'Session', 'Status', 'Expected', 'Attended'],
      ...sessions.map((s) => [s.date, s.time, programmeById(s.programmeId)?.name ?? '', s.title, s.status, s.expected, s.attended ?? '']),
    ]
    download('calmpath-sessions-demo.csv', rows.map((r) => r.map(csvCell).join(',')).join('\n'), 'text/csv')
  }

  const exportSummary = () => {
    const o = computeOverview(participants, sessions)
    const lines = [
      'CalmPath Groups — Programme summary (DEMO DATA)',
      '',
      `Participants enrolled: ${o.enrolled}`,
      `Active programmes: ${o.activeProgrammes}`,
      `Average attendance: ${o.attendanceRate}%`,
      `Session completion: ${o.completionRate}%`,
      `Flagged for follow-up: ${o.atRisk}`,
      '',
      ...programmes.map((p) => {
        const s = programmeStats(p.id, participants)
        return `${p.name}: ${s.count} participants, ${s.attendance ?? '—'}% attendance, ${p.sessionsCompleted}/${p.sessionsTotal} sessions`
      }),
      '',
      'Fictional data for demonstration purposes only.',
    ]
    download('calmpath-summary-demo.txt', lines.join('\n'), 'text/plain')
  }

  const reports = [
    { title: 'Participant register', description: 'Every participant with programme, status, engagement and attendance.', icon: FileSpreadsheet, format: 'CSV', action: exportParticipants },
    { title: 'Session log', description: 'All scheduled, completed and cancelled sessions with attendance counts.', icon: FileBarChart, format: 'CSV', action: exportSessions },
    { title: 'Programme summary', description: 'Headline metrics and per-programme figures for service reviews.', icon: FileText, format: 'TXT', action: exportSummary },
  ]

  return (
    <>
      <PageHeader
        title="Reports"
        description="Export the current demo data for review. Exports reflect any participants or sessions you add in this browser session."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {reports.map((r) => (
          <section key={r.title} className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-[0_1px_2px_rgba(19,40,74,0.04)]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-teal-soft text-teal">
              <r.icon className="size-5" aria-hidden />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-semibold text-foreground">{r.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{r.description}</p>
            </div>
            <Button variant="outline" className="mt-auto w-fit" onClick={r.action}>
              <Download aria-hidden /> Export {r.format}
            </Button>
          </section>
        ))}
      </div>

      <Panel title="Previously generated" description="Sample archive entries" className="mt-6" bodyClassName="px-0 pb-2 md:px-0">
        <ul className="divide-y">
          {pastReports.map((r) => (
            <li key={r.title} className="flex items-center gap-4 px-5 py-3.5 md:px-6">
              <FileText className="size-4 text-muted-foreground" aria-hidden />
              <span className="flex-1 text-sm font-medium text-foreground">{r.title}</span>
              <span className="hidden text-sm text-muted-foreground sm:block">{r.size}</span>
              <span className="text-sm text-muted-foreground tabular-nums">{formatDate(r.date)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}
