import { addDays, feedbackRatings, programmes, TODAY, type Participant } from './data'
import { formatDate } from './format'

export type RangePreset = '4w' | '8w' | '12w' | 'all' | 'custom'

export const rangeOptions: { value: RangePreset; label: string }[] = [
  { value: '4w', label: 'Last 4 weeks' },
  { value: '8w', label: 'Last 8 weeks' },
  { value: '12w', label: 'Last 12 weeks' },
  { value: 'all', label: 'All time' },
  { value: 'custom', label: 'Custom range' },
]

export const EARLIEST = '2026-09-01'
export const COMPLETION_THRESHOLD = 0.75

export function resolveRange(preset: RangePreset, custom: { from: string; to: string }) {
  if (preset === 'custom') return { from: custom.from || EARLIEST, to: custom.to || TODAY }
  if (preset === 'all') return { from: EARLIEST, to: TODAY }
  const weeks = Number(preset.replace('w', ''))
  return { from: addDays(TODAY, -weeks * 7), to: TODAY }
}

export interface CohortRow {
  id: string
  name: string
  shortName: string
  participants: number
  withdrawn: number
  sessions: number
  attendance: number | null
  completion: number | null
  highEngagement: number
  engagement: { High: number; Medium: number; Low: number }
  feedback: number | null
}

function weekStart(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`)
  const offset = (d.getUTCDay() + 6) % 7
  return addDays(iso, -offset)
}

export function computeOutcomes(participants: Participant[], range: { from: string; to: string }, programmeIds: string[]) {
  const inScope = participants.filter((p) => programmeIds.includes(p.programmeId))
  const inRange = (date: string) => date >= range.from && date <= range.to

  const cohorts: CohortRow[] = programmes
    .filter((pr) => programmeIds.includes(pr.id))
    .map((pr) => {
      const group = inScope.filter((p) => p.programmeId === pr.id)
      const records = group.flatMap((p) => p.attendanceHistory.filter((h) => inRange(h.date)))
      const sessions = new Set(records.map((r) => r.date)).size
      const attended = records.filter((r) => r.attended).length
      const withRecords = group.filter((p) => p.attendanceHistory.some((h) => inRange(h.date)))
      const meeting = withRecords.filter((p) => {
        if (p.status === 'Withdrawn') return false
        const own = p.attendanceHistory.filter((h) => inRange(h.date))
        return own.filter((h) => h.attended).length / own.length >= COMPLETION_THRESHOLD
      }).length
      const current = group.filter((p) => p.status !== 'Withdrawn')
      const engagement = {
        High: current.filter((p) => p.engagement === 'High').length,
        Medium: current.filter((p) => p.engagement === 'Medium').length,
        Low: current.filter((p) => p.engagement === 'Low').length,
      }
      return {
        id: pr.id,
        name: pr.name,
        shortName: pr.shortName,
        participants: group.length,
        withdrawn: group.length - current.length,
        sessions,
        attendance: records.length ? Math.round((attended / records.length) * 100) : null,
        completion: withRecords.length ? Math.round((meeting / withRecords.length) * 100) : null,
        highEngagement: current.length ? Math.round((engagement.High / current.length) * 100) : 0,
        engagement,
        feedback: feedbackRatings.find((r) => pr.shortName.startsWith(r.programme))?.rating ?? null,
      }
    })

  const allRecords = inScope.flatMap((p) =>
    p.attendanceHistory.filter((h) => inRange(h.date)).map((h) => ({ ...h, programmeId: p.programmeId })),
  )

  const weekMap = new Map<string, Record<string, { attended: number; total: number }>>()
  for (const r of allRecords) {
    const wk = weekStart(r.date)
    const bucket = weekMap.get(wk) ?? {}
    const cell = bucket[r.programmeId] ?? { attended: 0, total: 0 }
    cell.total += 1
    if (r.attended) cell.attended += 1
    bucket[r.programmeId] = cell
    weekMap.set(wk, bucket)
  }
  const weekly = [...weekMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([wk, bucket]) => {
      const row: Record<string, string | number | null> = {
        week: wk,
        label: formatDate(wk, { day: 'numeric', month: 'short' }),
      }
      let attended = 0
      let total = 0
      for (const id of programmeIds) {
        const cell = bucket[id]
        row[id] = cell ? Math.round((cell.attended / cell.total) * 100) : null
        if (cell) {
          attended += cell.attended
          total += cell.total
        }
      }
      row.overall = total ? Math.round((attended / total) * 100) : null
      return row
    })

  const attendedTotal = allRecords.filter((r) => r.attended).length
  const withData = cohorts.filter((c) => c.completion !== null)
  const current = inScope.filter((p) => p.status !== 'Withdrawn')
  const kpis = {
    attendance: allRecords.length ? Math.round((attendedTotal / allRecords.length) * 100) : null,
    completion: withData.length
      ? Math.round(withData.reduce((s, c) => s + (c.completion ?? 0) * c.participants, 0) / withData.reduce((s, c) => s + c.participants, 0))
      : null,
    highEngagement: current.length ? Math.round((current.filter((p) => p.engagement === 'High').length / current.length) * 100) : 0,
    sessions: cohorts.reduce((s, c) => s + c.sessions, 0),
    participants: current.length,
    withdrawn: inScope.length - current.length,
  }

  return { cohorts, weekly, kpis }
}

export function toCsv(rows: (string | number | null)[][]) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null ? '' : String(cell)
          return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
        })
        .join(','),
    )
    .join('\n')
}

export function downloadCsv(filename: string, rows: (string | number | null)[][]) {
  const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
