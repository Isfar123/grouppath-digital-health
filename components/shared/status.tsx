import { cn } from '@/lib/utils'
import type { Engagement, ParticipantStatus, ProgrammeStatus, SessionStatus } from '@/lib/data'

type AnyStatus = ParticipantStatus | ProgrammeStatus | SessionStatus | 'Upcoming' | 'Today'

const tone: Record<AnyStatus, string> = {
  Active: 'bg-teal-soft text-accent-foreground',
  Completed: 'bg-secondary text-secondary-foreground',
  Enrolling: 'bg-primary/8 text-primary',
  Scheduled: 'bg-primary/8 text-primary',
  Upcoming: 'bg-primary/8 text-primary',
  Today: 'bg-teal-soft text-accent-foreground',
  Paused: 'bg-muted text-muted-foreground',
  'At risk': 'bg-warning-soft text-warning',
  Withdrawn: 'bg-destructive/8 text-destructive',
  Cancelled: 'bg-destructive/8 text-destructive',
}

export function StatusBadge({ status, className }: { status: AnyStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap',
        tone[status],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  )
}

const levels: Record<Engagement, number> = { Low: 1, Medium: 2, High: 3 }

export function EngagementIndicator({ level, showLabel = true }: { level: Engagement; showLabel?: boolean }) {
  const filled = levels[level]
  const color = level === 'High' ? 'bg-teal' : level === 'Medium' ? 'bg-chart-4' : 'bg-warning'
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={cn('w-1 rounded-sm', n <= filled ? color : 'bg-border')}
            style={{ height: `${6 + n * 3}px` }}
          />
        ))}
      </span>
      <span className={cn('text-sm text-foreground', !showLabel && 'sr-only')}>{level}</span>
    </span>
  )
}

export function MeterBar({ value, className, tone = 'teal' }: { value: number; className?: string; tone?: 'teal' | 'navy' }) {
  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-secondary', className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-all', tone === 'teal' ? 'bg-teal' : 'bg-primary')}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}
