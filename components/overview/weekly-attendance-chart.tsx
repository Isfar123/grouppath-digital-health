'use client'

import { Area, AreaChart, CartesianGrid, Line, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Panel } from '@/components/shared/panel'
import { weeklyAttendance } from '@/lib/data'

const config = {
  attendance: { label: 'Attendance %', color: 'var(--chart-2)' },
  target: { label: 'Target', color: 'var(--chart-4)' },
} satisfies ChartConfig

export function WeeklyAttendanceChart({ className }: { className?: string }) {
  return (
    <Panel
      title="Weekly attendance"
      description="Share of expected participants attending, last 11 weeks"
      className={className}
      action={
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-chart-2" aria-hidden /> Attendance
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-chart-4" aria-hidden /> 80% target
          </span>
        </div>
      }
    >
      <ChartContainer config={config} className="aspect-auto h-64 w-full">
        <AreaChart data={weeklyAttendance} margin={{ left: -16, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="attendanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-attendance)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--color-attendance)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis domain={[60, 100]} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
          <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
          <Line dataKey="target" stroke="var(--color-target)" strokeDasharray="4 4" dot={false} strokeWidth={1.5} />
          <Area
            dataKey="attendance"
            type="monotone"
            stroke="var(--color-attendance)"
            strokeWidth={2.5}
            fill="url(#attendanceFill)"
            dot={{ r: 3, fill: 'var(--color-attendance)', strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ChartContainer>
    </Panel>
  )
}
