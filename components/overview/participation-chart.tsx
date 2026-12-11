'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Panel } from '@/components/shared/panel'
import { participationByProgramme } from '@/lib/metrics'
import type { Participant } from '@/lib/data'

const config = {
  engaged: { label: 'Active / completed', color: 'var(--chart-1)' },
  atRisk: { label: 'Needs check-in', color: 'var(--chart-3)' },
  withdrawn: { label: 'Withdrawn', color: 'var(--chart-5)' },
} satisfies ChartConfig

export function ParticipationChart({ participants, className }: { participants: Participant[]; className?: string }) {
  const data = participationByProgramme(participants)
  return (
    <Panel title="Programme participation" description="Participants by programme and current status" className={className}>
      <ChartContainer config={config} className="aspect-auto h-64 w-full">
        <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }} barSize={28}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="programme" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="engaged" stackId="a" fill="var(--color-engaged)" radius={[0, 0, 4, 4]} />
          <Bar dataKey="atRisk" stackId="a" fill="var(--color-atRisk)" />
          <Bar dataKey="withdrawn" stackId="a" fill="var(--color-withdrawn)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </Panel>
  )
}
