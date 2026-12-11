export const TODAY = '2026-12-11'

export type ProgrammeStatus = 'Active' | 'Enrolling' | 'Completed' | 'Paused'
export type ParticipantStatus = 'Active' | 'At risk' | 'Completed' | 'Paused' | 'Withdrawn'
export type Engagement = 'High' | 'Medium' | 'Low'
export type SessionStatus = 'Scheduled' | 'Completed' | 'Cancelled'
export type SessionFormat = 'Online' | 'In person'

export interface Facilitator {
  id: string
  name: string
  role: string
  initials: string
}

export interface Programme {
  id: string
  name: string
  shortName: string
  description: string
  facilitatorId: string
  sessionsTotal: number
  sessionsCompleted: number
  status: ProgrammeStatus
  format: SessionFormat
  startDate: string
  weekday: string
  time: string
  capacity: number
  outcomes: string[]
}

export interface AttendanceRecord {
  sessionNumber: number
  date: string
  attended: boolean
}

export interface Participant {
  id: string
  name: string
  email: string
  programmeId: string
  enrolledOn: string
  status: ParticipantStatus
  engagement: Engagement
  attendanceHistory: AttendanceRecord[]
  notes?: string
}

export interface Session {
  id: string
  title: string
  programmeId: string
  sessionNumber: number
  date: string
  time: string
  durationMins: number
  facilitatorId: string
  format: SessionFormat
  location: string
  status: SessionStatus
  attended?: number
  expected: number
}

export type ResourceType = 'Worksheet' | 'Exercise' | 'Session guide' | 'Handout' | 'Audio script'
export type ResourceAudience = 'Facilitators' | 'Participants' | 'Everyone'

export interface Resource {
  id: string
  title: string
  description: string
  type: ResourceType
  audience: ResourceAudience
  programmeId: string | null
  format: 'PDF' | 'DOCX' | 'TXT'
  pages: number
  updated: string
  body: string[]
}

export const facilitators: Facilitator[] = [
  { id: 'f-alex', name: 'Alex Morgan', role: 'Lead facilitator', initials: 'AM' },
  { id: 'f-priya', name: 'Priya Natarajan', role: 'Group facilitator', initials: 'PN' },
  { id: 'f-daniel', name: 'Daniel Okafor', role: 'Group facilitator', initials: 'DO' },
  { id: 'f-hannah', name: 'Hannah Lewis', role: 'Wellbeing practitioner', initials: 'HL' },
  { id: 'f-tomas', name: 'Tomás Reyes', role: 'Associate facilitator', initials: 'TR' },
]

export const programmes: Programme[] = [
  {
    id: 'anxiety-management',
    name: 'Anxiety Management',
    shortName: 'Anxiety',
    description:
      'An eight-week group course introducing practical techniques for noticing anxious thinking, gradual exposure planning and calming routines for everyday situations.',
    facilitatorId: 'f-alex',
    sessionsTotal: 8,
    sessionsCompleted: 6,
    status: 'Active',
    format: 'Online',
    startDate: '2026-10-29',
    weekday: 'Thursday',
    time: '10:00',
    capacity: 14,
    outcomes: ['Recognise worry cycles', 'Build a personal coping plan', 'Practise grounding techniques'],
  },
  {
    id: 'emotional-resilience',
    name: 'Building Emotional Resilience',
    shortName: 'Resilience',
    description:
      'A six-week programme exploring values, self-compassion and problem-solving skills to help participants respond flexibly to setbacks and change.',
    facilitatorId: 'f-priya',
    sessionsTotal: 6,
    sessionsCompleted: 4,
    status: 'Active',
    format: 'In person',
    startDate: '2026-11-03',
    weekday: 'Tuesday',
    time: '18:00',
    capacity: 12,
    outcomes: ['Identify personal values', 'Use structured problem-solving', 'Strengthen support networks'],
  },
  {
    id: 'mindfulness-wellbeing',
    name: 'Mindfulness and Wellbeing',
    shortName: 'Mindfulness',
    description:
      'Guided group practice in breath awareness, body scans and mindful movement, with weekly home practice and reflective discussion.',
    facilitatorId: 'f-hannah',
    sessionsTotal: 8,
    sessionsCompleted: 3,
    status: 'Active',
    format: 'Online',
    startDate: '2026-11-18',
    weekday: 'Wednesday',
    time: '12:30',
    capacity: 16,
    outcomes: ['Establish a home practice', 'Notice attention patterns', 'Apply mindful pauses at work'],
  },
  {
    id: 'managing-stress',
    name: 'Managing Stress',
    shortName: 'Stress',
    description:
      'A practical six-week course covering stress awareness, time and energy planning, boundary setting and relaxation skills.',
    facilitatorId: 'f-daniel',
    sessionsTotal: 6,
    sessionsCompleted: 5,
    status: 'Active',
    format: 'In person',
    startDate: '2026-11-02',
    weekday: 'Monday',
    time: '14:00',
    capacity: 12,
    outcomes: ['Map personal stress signals', 'Plan energy across the week', 'Practise progressive relaxation'],
  },
  {
    id: 'better-sleep',
    name: 'Better Sleep Habits',
    shortName: 'Sleep',
    description:
      'A four-week group introducing sleep routines, wind-down planning and keeping a simple sleep diary. Enrolment opens for January.',
    facilitatorId: 'f-tomas',
    sessionsTotal: 4,
    sessionsCompleted: 0,
    status: 'Enrolling',
    format: 'Online',
    startDate: '2027-01-12',
    weekday: 'Tuesday',
    time: '19:00',
    capacity: 18,
    outcomes: ['Create a wind-down routine', 'Keep a sleep diary', 'Review daytime habits'],
  },
  {
    id: 'confidence-self-esteem',
    name: 'Confidence and Self-Esteem',
    shortName: 'Confidence',
    description:
      'A six-week course exploring self-critical thinking, assertive communication and recognising personal strengths.',
    facilitatorId: 'f-priya',
    sessionsTotal: 6,
    sessionsCompleted: 6,
    status: 'Completed',
    format: 'In person',
    startDate: '2026-09-15',
    weekday: 'Tuesday',
    time: '10:30',
    capacity: 12,
    outcomes: ['Notice the inner critic', 'Practise assertive requests', 'Build a strengths inventory'],
  },
]

const names = [
  'Amara Osei', 'Ben Hartley', 'Chloe Whitfield', 'Dev Malhotra', 'Elena Petrova', 'Finn Gallagher',
  'Grace Adebayo', 'Harvey Collins', 'Isla McKenzie', 'Jamal Rahman', 'Katie Brennan', 'Leo Fischer',
  'Maya Thornton', 'Nathan Clarke', 'Olivia Sutton', 'Rhys Morgan-Price', 'Sana Qureshi', 'Theo Lambert',
  'Una Kowalski', 'Victor Ashworth', 'Willow Bates', 'Yusuf Demir', 'Zara Holloway', 'Aidan Murphy',
  'Bethany Cole', 'Carlos Mendes', 'Daisy Pemberton', 'Ethan Wright', 'Fatima Begum', 'George Lindqvist',
  'Hollie Marsh', 'Ibrahim Saleh', 'Jess Okonkwo', 'Kieran Doyle', 'Lucy Fairbanks', 'Mohammed Idris',
  'Nadia Romero', 'Oscar Bellamy', 'Poppy Grant', 'Ravi Shah', 'Sophie Delaney', 'Tyler Reid',
]

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

const enrolmentProgrammes = [
  'anxiety-management', 'emotional-resilience', 'mindfulness-wellbeing', 'managing-stress',
  'anxiety-management', 'mindfulness-wellbeing', 'confidence-self-esteem',
]

function buildParticipants(): Participant[] {
  const rand = seeded(42)
  return names.map((name, i) => {
    const programmeId = i >= 38 ? 'better-sleep' : enrolmentProgrammes[i % enrolmentProgrammes.length]
    const programme = programmes.find((p) => p.id === programmeId)!
    const reliability = 0.55 + rand() * 0.45
    const history: AttendanceRecord[] = Array.from({ length: programme.sessionsCompleted }, (_, n) => ({
      sessionNumber: n + 1,
      date: addDays(programme.startDate, n * 7),
      attended: rand() < reliability,
    }))
    const attendance = history.length
      ? history.filter((h) => h.attended).length / history.length
      : 1
    const withdrawn = i === 13 || i === 29
    let status: ParticipantStatus = 'Active'
    if (programme.status === 'Completed') status = 'Completed'
    else if (withdrawn) status = 'Withdrawn'
    else if (i === 22) status = 'Paused'
    else if (history.length && attendance < 0.6) status = 'At risk'
    const engagement: Engagement =
      status === 'Withdrawn' || attendance < 0.6 ? 'Low' : attendance < 0.84 ? 'Medium' : 'High'
    const [first, last] = name.toLowerCase().replace(/[^a-z ]/g, '').split(' ')
    return {
      id: `p-${String(i + 1).padStart(3, '0')}`,
      name,
      email: `${first}.${last}@example.com`,
      programmeId,
      enrolledOn: addDays(programme.startDate, -Math.floor(rand() * 18) - 3),
      status,
      engagement,
      attendanceHistory: history,
    }
  })
}

export const initialParticipants: Participant[] = buildParticipants()

export function attendanceRate(p: Pick<Participant, 'attendanceHistory'>) {
  if (!p.attendanceHistory.length) return null
  return Math.round(
    (p.attendanceHistory.filter((h) => h.attended).length / p.attendanceHistory.length) * 100,
  )
}

const sessionTitles: Record<string, string[]> = {
  'anxiety-management': [
    'Understanding anxiety', 'The worry cycle', 'Noticing thoughts', 'Grounding skills',
    'Gradual steps planning', 'Calming routines', 'Reviewing progress', 'Staying well plan',
  ],
  'emotional-resilience': [
    'What is resilience?', 'Values and direction', 'Self-compassion', 'Problem-solving',
    'Support networks', 'Looking ahead',
  ],
  'mindfulness-wellbeing': [
    'Arriving in the present', 'Breath awareness', 'The body scan', 'Mindful movement',
    'Working with distraction', 'Kindness practice', 'Mindful pauses', 'Sustaining practice',
  ],
  'managing-stress': [
    'Stress signals', 'Energy and time', 'Boundaries', 'Relaxation skills', 'Healthy routines',
    'Personal action plan',
  ],
  'better-sleep': ['Sleep basics', 'Wind-down routines', 'Sleep diary review', 'Keeping it going'],
  'confidence-self-esteem': [
    'Where confidence comes from', 'The inner critic', 'Strengths inventory', 'Assertive communication',
    'Facing challenges', 'Celebrating progress',
  ],
}

const locations: Record<SessionFormat, string> = {
  Online: 'Video room',
  'In person': 'Riverside Community Hub, Room 2',
}

function buildSessions(): Session[] {
  const rand = seeded(7)
  const sessions: Session[] = []
  for (const programme of programmes) {
    const titles = sessionTitles[programme.id]
    const enrolled = initialParticipants.filter(
      (p) => p.programmeId === programme.id && p.status !== 'Withdrawn',
    ).length
    titles.forEach((title, n) => {
      const completed = n < programme.sessionsCompleted
      sessions.push({
        id: `s-${programme.id}-${n + 1}`,
        title,
        programmeId: programme.id,
        sessionNumber: n + 1,
        date: addDays(programme.startDate, n * 7),
        time: programme.time,
        durationMins: programme.id === 'mindfulness-wellbeing' ? 60 : 90,
        facilitatorId: programme.facilitatorId,
        format: programme.format,
        location: locations[programme.format],
        status: completed ? 'Completed' : 'Scheduled',
        expected: enrolled,
        attended: completed ? Math.max(1, Math.round(enrolled * (0.68 + rand() * 0.27))) : undefined,
      })
    })
  }
  sessions.push({
    id: 's-drop-in-1',
    title: 'Facilitator peer supervision',
    programmeId: 'anxiety-management',
    sessionNumber: 0,
    date: '2026-12-15',
    time: '16:00',
    durationMins: 60,
    facilitatorId: 'f-alex',
    format: 'Online',
    location: 'Video room',
    status: 'Scheduled',
    expected: 5,
  })
  return sessions.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
}

export const initialSessions: Session[] = buildSessions()

export const resources: Resource[] = [
  {
    id: 'r-1', title: 'Worry time planner', type: 'Worksheet', audience: 'Participants',
    programmeId: 'anxiety-management', format: 'PDF', pages: 2, updated: '2026-11-20',
    description: 'A weekly planner for scheduling a short, contained period to note down and review worries.',
    body: ['Choose a regular 15-minute slot each day.', 'Jot down worries as they arise and set them aside.', 'During worry time, sort each item: can I act on this now, later, or not at all?'],
  },
  {
    id: 'r-2', title: '5-4-3-2-1 grounding exercise', type: 'Exercise', audience: 'Everyone',
    programmeId: 'anxiety-management', format: 'PDF', pages: 1, updated: '2026-11-04',
    description: 'A short sensory exercise for returning attention to the present moment.',
    body: ['Name five things you can see.', 'Four things you can feel.', 'Three things you can hear.', 'Two things you can smell.', 'One thing you can taste.'],
  },
  {
    id: 'r-3', title: 'Session 5 facilitator guide: Gradual steps', type: 'Session guide', audience: 'Facilitators',
    programmeId: 'anxiety-management', format: 'DOCX', pages: 9, updated: '2026-11-25',
    description: 'Timings, discussion prompts and group activity notes for the gradual steps session.',
    body: ['Welcome and check-in (10 mins).', 'Recap of home practice (15 mins).', 'Building a step ladder in pairs (30 mins).', 'Group reflection and planning (25 mins).', 'Close and home practice (10 mins).'],
  },
  {
    id: 'r-4', title: 'Personal values card sort', type: 'Exercise', audience: 'Participants',
    programmeId: 'emotional-resilience', format: 'PDF', pages: 4, updated: '2026-10-30',
    description: 'Sort value cards into piles to reflect on what matters most right now.',
    body: ['Read through each value card.', 'Sort into: very important, important, less important.', 'Choose your top three and note one small action for each.'],
  },
  {
    id: 'r-5', title: 'Problem-solving steps', type: 'Worksheet', audience: 'Participants',
    programmeId: 'emotional-resilience', format: 'PDF', pages: 2, updated: '2026-11-12',
    description: 'A structured six-step worksheet for breaking down a practical problem.',
    body: ['Define the problem in one sentence.', 'List possible options without judging them.', 'Weigh up pros and cons.', 'Choose an option and plan the first step.', 'Try it out.', 'Review how it went.'],
  },
  {
    id: 'r-6', title: 'Ten-minute body scan', type: 'Audio script', audience: 'Everyone',
    programmeId: 'mindfulness-wellbeing', format: 'TXT', pages: 3, updated: '2026-11-18',
    description: 'A written script facilitators can read aloud or participants can follow at home.',
    body: ['Find a comfortable position, sitting or lying down.', 'Bring attention to the breath for a few moments.', 'Slowly move attention from the feet upwards, noticing sensations without trying to change them.'],
  },
  {
    id: 'r-7', title: 'Home practice log', type: 'Worksheet', audience: 'Participants',
    programmeId: 'mindfulness-wellbeing', format: 'PDF', pages: 1, updated: '2026-11-18',
    description: 'A simple weekly log for noting practice length and observations.',
    body: ['Date', 'Practice', 'Minutes', 'What did you notice?'],
  },
  {
    id: 'r-8', title: 'Stress signals map', type: 'Worksheet', audience: 'Participants',
    programmeId: 'managing-stress', format: 'PDF', pages: 2, updated: '2026-11-02',
    description: 'Map early physical, emotional and behavioural signs that pressure is building.',
    body: ['Body: what do you notice physically?', 'Feelings: which emotions show up?', 'Behaviour: what do you do more or less of?'],
  },
  {
    id: 'r-9', title: 'Running a group check-in', type: 'Session guide', audience: 'Facilitators',
    programmeId: null, format: 'DOCX', pages: 5, updated: '2026-10-14',
    description: 'General guidance on opening sessions, setting group agreements and keeping check-ins inclusive.',
    body: ['Revisit the group agreement at the start of each session.', 'Offer a choice to pass.', 'Keep check-ins brief and time-boxed.'],
  },
  {
    id: 'r-10', title: 'Wind-down routine builder', type: 'Handout', audience: 'Participants',
    programmeId: 'better-sleep', format: 'PDF', pages: 2, updated: '2026-12-01',
    description: 'Ideas for building a consistent 30–60 minute routine before bed.',
    body: ['Pick a consistent start time.', 'Dim lights and reduce screens.', 'Choose two calming activities.'],
  },
  {
    id: 'r-11', title: 'Strengths inventory', type: 'Worksheet', audience: 'Participants',
    programmeId: 'confidence-self-esteem', format: 'PDF', pages: 3, updated: '2026-09-22',
    description: 'Prompts to help participants notice and record personal strengths and achievements.',
    body: ['List three things others thank you for.', 'Recall a challenge you handled well.', 'Which strengths helped?'],
  },
  {
    id: 'r-12', title: 'Signposting and support information', type: 'Handout', audience: 'Everyone',
    programmeId: null, format: 'PDF', pages: 2, updated: '2026-12-03',
    description: 'A template for listing local and national support services relevant to your organisation.',
    body: ['Add your organisation’s urgent support contacts here.', 'List local community services.', 'Include out-of-hours options.'],
  },
]

export interface ActivityItem {
  id: string
  kind: 'enrolment' | 'attendance' | 'resource' | 'session' | 'completion' | 'flag'
  text: string
  time: string
}

export const recentActivity: ActivityItem[] = [
  { id: 'a1', kind: 'attendance', text: 'Attendance recorded for Anxiety Management · Session 6 (11 of 13)', time: '2026-12-10T11:42' },
  { id: 'a2', kind: 'enrolment', text: 'Poppy Grant enrolled in Better Sleep Habits', time: '2026-12-10T09:15' },
  { id: 'a3', kind: 'flag', text: 'Elena Petrova flagged for follow-up after two missed sessions', time: '2026-12-09T17:20' },
  { id: 'a4', kind: 'resource', text: 'Hannah Lewis updated “Ten-minute body scan” script', time: '2026-12-09T13:05' },
  { id: 'a5', kind: 'session', text: 'Managing Stress · Session 6 moved to 14:00', time: '2026-12-08T16:48' },
  { id: 'a6', kind: 'completion', text: 'Confidence and Self-Esteem cohort marked complete', time: '2026-12-07T10:00' },
]

export const weeklyAttendance = [
  { week: 'W40', attendance: 81, target: 80 },
  { week: 'W41', attendance: 84, target: 80 },
  { week: 'W42', attendance: 79, target: 80 },
  { week: 'W43', attendance: 86, target: 80 },
  { week: 'W44', attendance: 83, target: 80 },
  { week: 'W45', attendance: 88, target: 80 },
  { week: 'W46', attendance: 85, target: 80 },
  { week: 'W47', attendance: 82, target: 80 },
  { week: 'W48', attendance: 87, target: 80 },
  { week: 'W49', attendance: 89, target: 80 },
  { week: 'W50', attendance: 86, target: 80 },
]

export const monthlyEnrolment = [
  { month: 'Jul', enrolled: 18, completed: 11 },
  { month: 'Aug', enrolled: 22, completed: 14 },
  { month: 'Sep', enrolled: 31, completed: 17 },
  { month: 'Oct', enrolled: 36, completed: 22 },
  { month: 'Nov', enrolled: 41, completed: 26 },
  { month: 'Dec', enrolled: 44, completed: 29 },
]

export const feedbackRatings = [
  { programme: 'Anxiety', rating: 4.6 },
  { programme: 'Resilience', rating: 4.4 },
  { programme: 'Mindfulness', rating: 4.7 },
  { programme: 'Stress', rating: 4.3 },
  { programme: 'Confidence', rating: 4.5 },
]

export const facilitatorById = (id: string) => facilitators.find((f) => f.id === id)
export const programmeById = (id: string) => programmes.find((p) => p.id === id)
