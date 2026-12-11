import { addDays, programmeById, TODAY, type Participant } from './data'

export type MeasureId = 'wellbeing' | 'worry' | 'stress'
export type TimepointId = 'baseline' | 'mid' | 'end'

export interface Measure {
  id: MeasureId
  name: string
  short: string
  description: string
  min: number
  max: number
  higherIsBetter: boolean
}

export const measures: Measure[] = [
  {
    id: 'wellbeing',
    name: 'Wellbeing Index',
    short: 'WBI-14',
    description: 'Fictional 14-item self-report wellbeing questionnaire. Higher scores indicate higher self-rated wellbeing.',
    min: 14,
    max: 70,
    higherIsBetter: true,
  },
  {
    id: 'worry',
    name: 'Worry Scale',
    short: 'WS-7',
    description: 'Fictional 7-item self-report worry questionnaire. Lower scores indicate less self-reported worry.',
    min: 0,
    max: 21,
    higherIsBetter: false,
  },
  {
    id: 'stress',
    name: 'Perceived Stress Check',
    short: 'PSC-10',
    description: 'Fictional 10-item self-report stress questionnaire. Lower scores indicate less self-reported stress.',
    min: 0,
    max: 40,
    higherIsBetter: false,
  },
]

export const timepoints: { id: TimepointId; label: string }[] = [
  { id: 'baseline', label: 'Baseline' },
  { id: 'mid', label: 'Mid-point' },
  { id: 'end', label: 'End' },
]

export interface AssessmentRecord {
  id: string
  participantId: string
  programmeId: string
  measureId: MeasureId
  timepoint: TimepointId
  dueDate: string
  score: number | null
}

export const measureById = (id: MeasureId) => measures.find((m) => m.id === id)!

function hash(str: string) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h) % 233280
}

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

export function timepointDueDate(programmeId: string, timepoint: TimepointId) {
  const programme = programmeById(programmeId)
  if (!programme) return null
  const offsets: Record<TimepointId, number> = {
    baseline: 0,
    mid: (Math.ceil(programme.sessionsTotal / 2) - 1) * 7,
    end: (programme.sessionsTotal - 1) * 7,
  }
  return addDays(programme.startDate, offsets[timepoint])
}

export function buildAssessments(participants: Participant[]): AssessmentRecord[] {
  const records: AssessmentRecord[] = []
  for (const p of participants) {
    const rand = seeded(hash(p.id))
    const attendance = p.attendanceHistory.length
      ? p.attendanceHistory.filter((h) => h.attended).length / p.attendanceHistory.length
      : 1
    const improvement = Math.min(1, 0.15 + rand() * 0.5 + (attendance - 0.6) * 0.6)
    const missChance = p.engagement === 'Low' ? 0.38 : p.engagement === 'Medium' ? 0.14 : 0.05
    const isNew = p.id.startsWith('p-new')

    for (const measure of measures) {
      const range = measure.max - measure.min
      const startOffset = measure.higherIsBetter ? 0.25 + rand() * 0.25 : 0.45 + rand() * 0.3
      for (const tp of timepoints) {
        const dueDate = timepointDueDate(p.programmeId, tp.id)
        if (!dueDate || dueDate > TODAY) continue
        const step = tp.id === 'baseline' ? 0 : tp.id === 'mid' ? 0.55 : 1
        const shift = improvement * 0.3 * step + (rand() - 0.5) * 0.08
        const position = measure.higherIsBetter ? startOffset + shift : startOffset - shift
        const score = Math.round(measure.min + Math.min(1, Math.max(0, position)) * range)
        const withdrawnGap = p.status === 'Withdrawn' && tp.id !== 'baseline'
        const missing = isNew || withdrawnGap || (tp.id !== 'baseline' && rand() < missChance) || rand() < 0.03
        records.push({
          id: `${p.id}-${measure.id}-${tp.id}`,
          participantId: p.id,
          programmeId: p.programmeId,
          measureId: measure.id,
          timepoint: tp.id,
          dueDate,
          score: missing ? null : score,
        })
      }
    }
  }
  return records
}

export interface MissingAssessment {
  participantId: string
  programmeId: string
  timepoint: TimepointId
  dueDate: string
  measures: MeasureId[]
}

export function missingAssessments(records: AssessmentRecord[], participants: Participant[]): MissingAssessment[] {
  const active = new Set(participants.filter((p) => p.status !== 'Withdrawn').map((p) => p.id))
  const map = new Map<string, MissingAssessment>()
  for (const r of records) {
    if (r.score !== null || !active.has(r.participantId)) continue
    const key = `${r.participantId}-${r.timepoint}`
    const existing = map.get(key)
    if (existing) existing.measures.push(r.measureId)
    else
      map.set(key, {
        participantId: r.participantId,
        programmeId: r.programmeId,
        timepoint: r.timepoint,
        dueDate: r.dueDate,
        measures: [r.measureId],
      })
  }
  return [...map.values()].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
}
