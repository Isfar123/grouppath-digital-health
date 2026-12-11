'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Star, TrendingUp, UserCheck, Users } from 'lucide-react'
import { useDemoStore } from '@/components/providers/demo-store'
import { ParticipationChart } from '@/components/overview/participation-chart'
import { WeeklyAttendanceChart } from '@/components/overview/weekly-attendance-chart'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { StatCard } from '@/components/shared/stat-card'
import { MeterBar } from '@/components/shared/status'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { feedbackRatings, monthlyEnrolment, programmes } from '@/lib/data'
import { computeOverview, programmeStats } from '@/lib/metrics'

const enrolmentConfig = {
  enrolled: { label: 'Enrolled', color: 'var(--chart-1)' },
  completed: { label: 'Completed', color: 'var(--chart-2)' },
} satisfies ChartConfig

export function AnalyticsView() {
  const { participants, sessions } = useDemoStore()
  const overview = computeOverview(participants, sessions)
  const avgRating = (feedbackRatings.reduce((s, r) => s + r.rating, 0) / feedbackRatings.length).toFixed(1)
  const engagement = (['High', 'Medium', 'Low'] as const).map((level) => ({
    level,
    count: participants.filter((p) => p.status !== 'Withdrawn' && p.engagement === level).length,
  }))
  const engagedTotal = engagement.reduce((s, e) => s + e.count, 0)

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Attendance, completion and engagement trends across all programmes. Figures use fictional demo data."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Participants enrolled" value={`${overview.enrolled}`} icon={Users} trend={{ value: '+7% vs last month', positive: true }} />
        <StatCard label="Average attendance" value={`${overview.attendanceRate}%`} icon={UserCheck} detail="Delivered sessions" />
        <StatCard label="Session completion" value={`${overview.completionRate}%`} icon={TrendingUp} detail="Active programmes" />
        <StatCard label="Average feedback" value={`${avgRating}/5`} icon={Star} detail="End-of-session surveys" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <WeeklyAttendanceChart className="xl:col-span-2" />
        <Panel title="Engagement mix" description="Facilitator-rated engagement, current participants">
          <ul className="flex flex-col gap-5">
            {engagement.map((e) => {
              const pct = engagedTotal ? Math.round((e.count / engagedTotal) * 100) : 0
              return (
                <li key={e.level} className="flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground">{e.level}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {e.count} · {pct}%
                    </span>
                  </div>
                  <MeterBar value={pct} tone={e.level === 'Low' ? 'navy' : 'teal'} />
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Enrolment and completion" description="Participants per month, last 6 months">
          <ChartContainer config={enrolmentConfig} className="aspect-auto h-64 w-full">
            <BarChart data={monthlyEnrolment} margin={{ left: -20, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="enrolled" fill="var(--color-enrolled)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" fill="var(--color-completed)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>
        <ParticipationChart participants={participants} />
      </div>

      <Panel title="Programme comparison" className="mt-6" bodyClassName="px-0 md:px-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-y bg-secondary/50 text-left text-xs tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-6 py-3 font-medium">Programme</th>
                <th scope="col" className="px-6 py-3 font-medium">Participants</th>
                <th scope="col" className="px-6 py-3 font-medium">Attendance</th>
                <th scope="col" className="px-6 py-3 font-medium">Progress</th>
                <th scope="col" className="px-6 py-3 font-medium">Feedback</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {programmes.map((p) => {
                const s = programmeStats(p.id, participants)
                const rating = feedbackRatings.find((r) => p.shortName.startsWith(r.programme))?.rating
                return (
                  <tr key={p.id}>
                    <th scope="row" className="px-6 py-3.5 text-left font-medium text-foreground">{p.name}</th>
                    <td className="px-6 py-3.5 text-foreground tabular-nums">{s.count}</td>
                    <td className="px-6 py-3.5 text-foreground tabular-nums">{s.attendance === null ? '—' : `${s.attendance}%`}</td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <MeterBar value={(p.sessionsCompleted / p.sessionsTotal) * 100} className="w-24" />
                        <span className="text-muted-foreground tabular-nums">
                          {p.sessionsCompleted}/{p.sessionsTotal}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-foreground tabular-nums">{rating ? `${rating}/5` : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}
