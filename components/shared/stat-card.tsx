import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  trend,
}: {
  label: string
  value: string
  detail?: string
  icon: LucideIcon
  trend?: { value: string; positive: boolean }
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-[0_1px_2px_rgba(19,40,74,0.04)]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <p className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">{value}</p>
        {trend && (
          <span
            className={cn(
              'text-xs font-medium',
              trend.positive ? 'text-accent-foreground' : 'text-warning',
            )}
          >
            {trend.value}
          </span>
        )}
      </div>
      {detail && <p className="text-xs leading-relaxed text-muted-foreground">{detail}</p>}
    </div>
  )
}
