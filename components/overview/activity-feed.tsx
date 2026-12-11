import { AlertCircle, BookOpen, CalendarCheck, CheckCircle2, UserPlus, UsersRound } from 'lucide-react'
import { Panel } from '@/components/shared/panel'
import { recentActivity, type ActivityItem } from '@/lib/data'
import { relativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'

const icons: Record<ActivityItem['kind'], { icon: typeof UserPlus; tone: string }> = {
  enrolment: { icon: UserPlus, tone: 'bg-teal-soft text-accent-foreground' },
  attendance: { icon: UsersRound, tone: 'bg-primary/8 text-primary' },
  resource: { icon: BookOpen, tone: 'bg-secondary text-muted-foreground' },
  session: { icon: CalendarCheck, tone: 'bg-primary/8 text-primary' },
  completion: { icon: CheckCircle2, tone: 'bg-teal-soft text-accent-foreground' },
  flag: { icon: AlertCircle, tone: 'bg-warning-soft text-warning' },
}

export function ActivityFeed() {
  return (
    <Panel title="Recent activity" description="Latest updates across your programmes" bodyClassName="pt-4">
      <ol className="relative flex flex-col gap-5">
        {recentActivity.map((item) => {
          const { icon: Icon, tone } = icons[item.kind]
          return (
            <li key={item.id} className="flex gap-3">
              <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', tone)}>
                <Icon className="size-4" aria-hidden />
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm leading-relaxed text-foreground text-pretty">{item.text}</p>
                <time dateTime={item.time} className="text-xs text-muted-foreground">
                  {relativeTime(item.time, '2026-12-11T08:30')}
                </time>
              </div>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
