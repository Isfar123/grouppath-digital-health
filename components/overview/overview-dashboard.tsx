'use client'

import Link from 'next/link'
import { Activity, CalendarClock, CheckCircle2, Layers, Plus, UserCheck, Users } from 'lucide-react'
import { useDemoStore } from '@/components/providers/demo-store'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { buttonVariants } from '@/components/ui/button'
import { computeOverview } from '@/lib/metrics'
import { formatDate } from '@/lib/format'
import { TODAY } from '@/lib/data'
import { WeeklyAttendanceChart } from './weekly-attendance-chart'
import { ParticipationChart } from './participation-chart'
import { UpcomingSessions } from './upcoming-sessions'
import { ActivityFeed } from './activity-feed'
import { ProgrammeProgress } from './programme-progress'

export function OverviewDashboard() {
  const { participants, sessions } = useDemoStore()
  const stats = computeOverview(participants, sessions)

  return (
    <>
      <PageHeader
        eyebrow={formatDate(TODAY, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        title="Good morning, Alex"
        description={
          <>
            You have {stats.upcomingWeek.length} sessions in the next seven days and {stats.atRisk} participants who may
            benefit from a check-in.
          </>
        }
        actions={
          <>
            <Link href="/sessions" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
              <CalendarClock aria-hidden /> View schedule
            </Link>
            <Link href="/participants?new=1" className={buttonVariants({ size: 'lg' })}>
              <Plus aria-hidden /> Add participant
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard
          label="Active programmes"
          value={String(stats.activeProgrammes)}
          detail={`${stats.enrollingProgrammes} more currently enrolling`}
          icon={Layers}
        />
        <StatCard
          label="Enrolled participants"
          value={String(stats.enrolled)}
          detail="Across all current cohorts"
          icon={Users}
          trend={{ value: '+6 this month', positive: true }}
        />
        <StatCard
          label="Upcoming sessions"
          value={String(stats.upcomingWeek.length)}
          detail={`${stats.upcoming.length} scheduled in total`}
          icon={CalendarClock}
        />
        <StatCard
          label="Attendance rate"
          value={`${stats.attendanceRate}%`}
          detail="Delivered sessions, all programmes"
          icon={UserCheck}
          trend={{ value: '+2.4 pts', positive: true }}
        />
        <StatCard
          label="Programme completion"
          value={`${stats.completionRate}%`}
          detail="Sessions delivered vs planned"
          icon={CheckCircle2}
        />
        <StatCard
          label="High engagement"
          value={`${stats.engagementRate}%`}
          detail="Participants rated high engagement"
          icon={Activity}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <WeeklyAttendanceChart className="xl:col-span-2" />
        <UpcomingSessions sessions={stats.upcoming.slice(0, 5)} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ParticipationChart participants={participants} className="xl:col-span-2" />
        <ActivityFeed />
      </div>

      <div className="mt-6">
        <ProgrammeProgress participants={participants} />
      </div>
    </>
  )
}
