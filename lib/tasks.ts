import { addDays, programmeById, TODAY, type Participant } from './data'
import { buildAssessments, missingAssessments, timepoints } from './assessments'

export type TaskCategory = 'Missed session' | 'Follow-up' | 'Assessment' | 'Admin'
export type TaskPriority = 'High' | 'Medium' | 'Low'
export type TaskStatus = 'To do' | 'In progress' | 'Waiting' | 'Completed'

export interface PractitionerTask {
  id: string
  title: string
  detail: string
  category: TaskCategory
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
  assigneeId: string
  programmeId: string | null
  participantId: string | null
}

export const taskCategories: TaskCategory[] = ['Missed session', 'Follow-up', 'Assessment', 'Admin']
export const taskPriorities: TaskPriority[] = ['High', 'Medium', 'Low']
export const taskStatuses: TaskStatus[] = ['To do', 'In progress', 'Waiting', 'Completed']

const adminTasks: Omit<PractitionerTask, 'id'>[] = [
  {
    title: 'Submit November attendance summary',
    detail: 'Collate attendance for all active cohorts and share with the service lead.',
    category: 'Admin', priority: 'High', status: 'In progress', dueDate: '2026-12-10',
    assigneeId: 'f-alex', programmeId: null, participantId: null,
  },
  {
    title: 'Confirm room booking for Resilience session 5',
    detail: 'Community centre room 2 needs confirmation 48 hours ahead.',
    category: 'Admin', priority: 'Medium', status: 'To do', dueDate: '2026-12-13',
    assigneeId: 'f-priya', programmeId: 'emotional-resilience', participantId: null,
  },
  {
    title: 'Finalise Better Sleep welcome pack',
    detail: 'Review the sleep diary template and joining instructions before enrolment closes.',
    category: 'Admin', priority: 'Medium', status: 'To do', dueDate: '2026-12-18',
    assigneeId: 'f-tomas', programmeId: 'better-sleep', participantId: null,
  },
  {
    title: 'Write up Stress session 5 facilitator notes',
    detail: 'Add group reflections and any adjustments for the final session.',
    category: 'Admin', priority: 'Low', status: 'To do', dueDate: '2026-12-12',
    assigneeId: 'f-daniel', programmeId: 'managing-stress', participantId: null,
  },
  {
    title: 'Send Confidence cohort completion letters',
    detail: 'Personalised completion letters for participants who finished the course.',
    category: 'Admin', priority: 'Low', status: 'Completed', dueDate: '2026-12-04',
    assigneeId: 'f-priya', programmeId: 'confidence-self-esteem', participantId: null,
  },
  {
    title: 'Quarterly data quality check',
    detail: 'Check for duplicate records and incomplete contact details in the demo dataset.',
    category: 'Admin', priority: 'Medium', status: 'Waiting', dueDate: '2026-12-19',
    assigneeId: 'f-alex', programmeId: null, participantId: null,
  },
  {
    title: 'Confirm January enrolment list',
    detail: 'Cross-check Better Sleep sign-ups against capacity of 18.',
    category: 'Admin', priority: 'High', status: 'To do', dueDate: '2026-12-16',
    assigneeId: 'f-tomas', programmeId: 'better-sleep', participantId: null,
  },
]

export function buildTasks(participants: Participant[]): PractitionerTask[] {
  const tasks: PractitionerTask[] = []
  const facilitatorFor = (programmeId: string) => programmeById(programmeId)?.facilitatorId ?? 'f-alex'

  for (const p of participants) {
    if (p.status === 'Withdrawn' || p.status === 'Completed') continue
    const programme = programmeById(p.programmeId)
    if (!programme) continue
    const history = p.attendanceHistory
    const last = history[history.length - 1]
    const previous = history[history.length - 2]

    if (last && !last.attended) {
      const consecutive = previous && !previous.attended
      tasks.push({
        id: `t-miss-${p.id}`,
        title: `Contact ${p.name} about missed session ${last.sessionNumber}`,
        detail: consecutive
          ? `Missed the last two ${programme.shortName} sessions. Check in and share catch-up materials.`
          : `Missed ${programme.shortName} session ${last.sessionNumber}. Share the session summary and catch-up worksheet.`,
        category: 'Missed session',
        priority: consecutive ? 'High' : 'Medium',
        status: 'To do',
        dueDate: addDays(last.date, 3),
        assigneeId: programme.facilitatorId,
        programmeId: p.programmeId,
        participantId: p.id,
      })
    }

    if (p.status === 'At risk') {
      tasks.push({
        id: `t-follow-${p.id}`,
        title: `Schedule a check-in call with ${p.name}`,
        detail: 'Attendance is below the 60% threshold. Discuss barriers to attending and agree next steps.',
        category: 'Follow-up',
        priority: 'High',
        status: 'In progress',
        dueDate: addDays(TODAY, 2),
        assigneeId: programme.facilitatorId,
        programmeId: p.programmeId,
        participantId: p.id,
      })
    }

    if (p.status === 'Paused') {
      tasks.push({
        id: `t-paused-${p.id}`,
        title: `Confirm return date with ${p.name}`,
        detail: 'Participation is paused. Agree whether to rejoin this cohort or transfer to the next one.',
        category: 'Follow-up',
        priority: 'Low',
        status: 'Waiting',
        dueDate: addDays(TODAY, 6),
        assigneeId: programme.facilitatorId,
        programmeId: p.programmeId,
        participantId: p.id,
      })
    }
  }

  const missing = missingAssessments(buildAssessments(participants), participants)
  for (const m of missing) {
    const participant = participants.find((p) => p.id === m.participantId)
    if (!participant || participant.status === 'Completed') continue
    const label = timepoints.find((t) => t.id === m.timepoint)!.label.toLowerCase()
    const due = addDays(m.dueDate, 7)
    tasks.push({
      id: `t-assess-${m.participantId}-${m.timepoint}`,
      title: `Collect ${label} assessments from ${participant.name}`,
      detail: `${m.measures.length} of 3 questionnaires outstanding for the ${label} assessment point.`,
      category: 'Assessment',
      priority: addDays(due, 14) < TODAY ? 'High' : 'Medium',
      status: 'To do',
      dueDate: due,
      assigneeId: facilitatorFor(m.programmeId),
      programmeId: m.programmeId,
      participantId: m.participantId,
    })
  }

  adminTasks.forEach((t, i) => tasks.push({ ...t, id: `t-admin-${i + 1}` }))

  const seen = new Set<string>()
  return tasks.filter((t) => (seen.has(t.id) ? false : (seen.add(t.id), true)))
}

export function daysBetween(fromIso: string, toIso: string) {
  return Math.round((new Date(`${toIso}T00:00:00Z`).getTime() - new Date(`${fromIso}T00:00:00Z`).getTime()) / 86400000)
}
