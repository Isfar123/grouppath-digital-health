import { addDays, programmes, TODAY, type Participant, type Session } from './data'

export function computeOverview(participants: Participant[], sessions: Session[]) {
  const enrolled = participants.filter((p) => p.status !== 'Withdrawn')
  const activeProgrammes = programmes.filter((p) => p.status === 'Active')
  const weekAhead = addDays(TODAY, 7)
  const upcoming = sessions.filter((s) => s.status === 'Scheduled' && s.date >= TODAY)
  const upcomingWeek = upcoming.filter((s) => s.date <= weekAhead)

  const completed = sessions.filter((s) => s.status === 'Completed' && s.attended !== undefined)
  const attended = completed.reduce((sum, s) => sum + (s.attended ?? 0), 0)
  const expected = completed.reduce((sum, s) => sum + s.expected, 0)
  const attendanceRate = expected ? Math.round((attended / expected) * 100) : 0

  const delivered = activeProgrammes.reduce((sum, p) => sum + p.sessionsCompleted, 0)
  const planned = activeProgrammes.reduce((sum, p) => sum + p.sessionsTotal, 0)
  const completionRate = planned ? Math.round((delivered / planned) * 100) : 0

  const highEngagement = enrolled.filter((p) => p.engagement === 'High').length
  const engagementRate = enrolled.length ? Math.round((highEngagement / enrolled.length) * 100) : 0

  return {
    enrolled: enrolled.length,
    atRisk: enrolled.filter((p) => p.status === 'At risk').length,
    activeProgrammes: activeProgrammes.length,
    enrollingProgrammes: programmes.filter((p) => p.status === 'Enrolling').length,
    upcoming,
    upcomingWeek,
    attendanceRate,
    completionRate,
    engagementRate,
  }
}

export function participationByProgramme(participants: Participant[]) {
  return programmes.map((programme) => {
    const group = participants.filter((p) => p.programmeId === programme.id)
    return {
      programme: programme.shortName,
      id: programme.id,
      engaged: group.filter((p) => p.status === 'Active' || p.status === 'Completed').length,
      atRisk: group.filter((p) => p.status === 'At risk' || p.status === 'Paused').length,
      withdrawn: group.filter((p) => p.status === 'Withdrawn').length,
      total: group.length,
    }
  })
}

export function programmeStats(programmeId: string, participants: Participant[]) {
  const group = participants.filter((p) => p.programmeId === programmeId && p.status !== 'Withdrawn')
  const withHistory = group.filter((p) => p.attendanceHistory.length)
  const attended = withHistory.reduce((s, p) => s + p.attendanceHistory.filter((h) => h.attended).length, 0)
  const possible = withHistory.reduce((s, p) => s + p.attendanceHistory.length, 0)
  return {
    count: group.length,
    attendance: possible ? Math.round((attended / possible) * 100) : null,
  }
}
