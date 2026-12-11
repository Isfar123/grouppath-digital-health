'use client'

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { programmes } from '@/lib/data'
import { COMPLETION_THRESHOLD, type CohortRow } from '@/lib/outcomes'

const palette = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-4)', 'var(--chart-3)', 'var(--chart-5)']

export function programmeColour(id: string) {
  const index = programmes.filter((p) => p.status !== 'Enrolling').findIndex((p) => p.id === id)
  return palette[index < 0 ? 4 : index % palette.length]
}

function EmptyChart({ message = 'No attendance records in this period.' }: { message?: string }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
      {message}
    </div>
  )
}

export function AttendanceTrendChart({
  data,
  programmeIds,
  animate = true,
}: {
  data: Record<string, string | number | null>[]
  programmeIds: string[]
  animate?: boolean
}) {
  const series = programmeIds.filter((id) => data.some((row) => row[id] !== null))
  if (!data.length || !series.length) return <EmptyChart />
  const config = Object.fromEntries(
    series.map((id) => [id, { label: programmes.find((p) => p.id === id)?.shortName ?? id, color: programmeColour(id) }]),
  ) satisfies ChartConfig

  return (
    <ChartContainer config={config} className="aspect-auto h-72 w-full">
      <LineChart data={data} margin={{ left: -16, right: 12, top: 8 }} accessibilityLayer>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
        <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
        <ReferenceLine y={80} stroke="var(--muted-foreground)" strokeDasharray="4 4" strokeOpacity={0.6} />
        <ChartTooltip content={<ChartTooltipContent formatter={(value, name) => (
          <div className="flex w-full items-center justify-between gap-4">
            <span className="text-muted-foreground">{config[name as string]?.label ?? name}</span>
            <span className="font-medium text-foreground tabular-nums">{value}%</span>
          </div>
        )} />} />
        <Legend verticalAlign="top" align="right" height={28} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={(v) => config[v]?.label ?? v} />
        {series.map((id) => (
          <Line
            key={id}
            dataKey={id}
            type="monotone"
            stroke={`var(--color-${id})`}
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls
            isAnimationActive={animate}
          />
        ))}
      </LineChart>
    </ChartContainer>
  )
}

const comparisonConfig = {
  attendance: { label: 'Attendance', color: 'var(--chart-1)' },
  completion: { label: 'Completion', color: 'var(--chart-2)' },
} satisfies ChartConfig

export function CohortComparisonChart({ cohorts, animate = true }: { cohorts: CohortRow[]; animate?: boolean }) {
  const data = cohorts.filter((c) => c.attendance !== null).map((c) => ({ cohort: c.shortName, attendance: c.attendance, completion: c.completion }))
  if (!data.length) return <EmptyChart message="No cohorts with sessions in this period." />
  return (
    <ChartContainer config={comparisonConfig} className="aspect-auto h-72 w-full">
      <BarChart data={data} margin={{ left: -16, right: 8, top: 8 }} accessibilityLayer>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="cohort" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
        <ReferenceLine y={COMPLETION_THRESHOLD * 100} stroke="var(--muted-foreground)" strokeDasharray="4 4" strokeOpacity={0.6} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Legend verticalAlign="top" align="right" height={28} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="attendance" name="Attendance" fill="var(--color-attendance)" radius={[4, 4, 0, 0]} isAnimationActive={animate} />
        <Bar dataKey="completion" name="Completion" fill="var(--color-completion)" radius={[4, 4, 0, 0]} isAnimationActive={animate} />
      </BarChart>
    </ChartContainer>
  )
}

const engagementConfig = {
  High: { label: 'High', color: 'var(--chart-2)' },
  Medium: { label: 'Medium', color: 'var(--chart-3)' },
  Low: { label: 'Low', color: 'var(--chart-1)' },
} satisfies ChartConfig

export function EngagementChart({ cohorts, animate = true }: { cohorts: CohortRow[]; animate?: boolean }) {
  const data = cohorts.filter((c) => c.participants > 0).map((c) => ({ cohort: c.shortName, ...c.engagement }))
  if (!data.length) return <EmptyChart message="No participants in the selected programmes." />
  return (
    <ChartContainer config={engagementConfig} className="aspect-auto h-72 w-full">
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 12, top: 8 }} accessibilityLayer>
        <CartesianGrid horizontal={false} strokeDasharray="3 3" />
        <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis type="category" dataKey="cohort" tickLine={false} axisLine={false} width={84} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Legend verticalAlign="top" align="right" height={28} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="High" stackId="e" fill="var(--color-High)" isAnimationActive={animate} />
        <Bar dataKey="Medium" stackId="e" fill="var(--color-Medium)" isAnimationActive={animate} />
        <Bar dataKey="Low" stackId="e" fill="var(--color-Low)" radius={[0, 4, 4, 0]} isAnimationActive={animate} />
      </BarChart>
    </ChartContainer>
  )
}
