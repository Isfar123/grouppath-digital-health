'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  initialParticipants,
  initialSessions,
  type Participant,
  type Session,
} from '@/lib/data'
import { buildAssessments, type AssessmentRecord } from '@/lib/assessments'
import { buildTasks, type PractitionerTask } from '@/lib/tasks'

interface DemoStore {
  participants: Participant[]
  sessions: Session[]
  assessments: AssessmentRecord[]
  tasks: PractitionerTask[]
  addParticipant: (p: Omit<Participant, 'id' | 'attendanceHistory'>) => Participant
  saveSession: (s: Omit<Session, 'id'> & { id?: string }) => Session
  deleteSession: (id: string) => void
  updateTask: (id: string, patch: Partial<Pick<PractitionerTask, 'status' | 'priority'>>) => void
}

const DemoStoreContext = createContext<DemoStore | null>(null)

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [participants, setParticipants] = useState(initialParticipants)
  const [sessions, setSessions] = useState(initialSessions)
  const [tasks, setTasks] = useState(() => buildTasks(initialParticipants))
  const assessments = useMemo(() => buildAssessments(participants), [participants])

  const updateTask = useCallback<DemoStore['updateTask']>((id, patch) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }, [])

  const addParticipant = useCallback<DemoStore['addParticipant']>((input) => {
    const created: Participant = {
      ...input,
      id: `p-new-${Date.now().toString(36)}`,
      attendanceHistory: [],
    }
    setParticipants((prev) => [created, ...prev])
    return created
  }, [])

  const saveSession = useCallback<DemoStore['saveSession']>((input) => {
    const saved: Session = { ...input, id: input.id ?? `s-new-${Date.now().toString(36)}` }
    setSessions((prev) => {
      const exists = prev.some((s) => s.id === saved.id)
      const next = exists ? prev.map((s) => (s.id === saved.id ? saved : s)) : [...prev, saved]
      return next.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    })
    return saved
  }, [])

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const value = useMemo(
    () => ({ participants, sessions, assessments, tasks, addParticipant, saveSession, deleteSession, updateTask }),
    [participants, sessions, assessments, tasks, addParticipant, saveSession, deleteSession, updateTask],
  )

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext)
  if (!ctx) throw new Error('useDemoStore must be used within DemoStoreProvider')
  return ctx
}
