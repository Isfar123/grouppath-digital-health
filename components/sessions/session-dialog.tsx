'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useDemoStore } from '@/components/providers/demo-store'
import { SimpleSelect } from '@/components/shared/simple-select'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { facilitators, programmeById, programmes, TODAY, type Session, type SessionFormat, type SessionStatus } from '@/lib/data'

interface FormState {
  title: string
  programmeId: string
  date: string
  time: string
  durationMins: string
  facilitatorId: string
  format: SessionFormat
  location: string
  status: SessionStatus
  expected: string
  attended: string
}

type Errors = Partial<Record<keyof FormState, string>>

function toForm(s: Session | null): FormState {
  if (!s)
    return {
      title: '',
      programmeId: '',
      date: TODAY,
      time: '10:00',
      durationMins: '90',
      facilitatorId: '',
      format: 'Online',
      location: 'Video room',
      status: 'Scheduled',
      expected: '',
      attended: '',
    }
  return {
    title: s.title,
    programmeId: s.programmeId,
    date: s.date,
    time: s.time,
    durationMins: String(s.durationMins),
    facilitatorId: s.facilitatorId,
    format: s.format,
    location: s.location,
    status: s.status,
    expected: String(s.expected),
    attended: s.attended !== undefined ? String(s.attended) : '',
  }
}

function validate(f: FormState): Errors {
  const e: Errors = {}
  if (!f.title.trim()) e.title = 'Enter a session title'
  else if (f.title.length > 80) e.title = 'Keep the title under 80 characters'
  if (!f.programmeId) e.programmeId = 'Choose a programme'
  if (!f.date) e.date = 'Choose a date'
  if (!/^\d{2}:\d{2}$/.test(f.time)) e.time = 'Choose a start time'
  const duration = Number(f.durationMins)
  if (!Number.isInteger(duration) || duration < 15 || duration > 240) e.durationMins = 'Between 15 and 240 minutes'
  if (!f.facilitatorId) e.facilitatorId = 'Choose a facilitator'
  if (!f.location.trim()) e.location = 'Enter a location or link name'
  const expected = Number(f.expected)
  if (f.expected === '' || !Number.isInteger(expected) || expected < 0 || expected > 50) e.expected = 'Enter 0–50'
  if (f.status === 'Completed') {
    const attended = Number(f.attended)
    if (f.attended === '' || !Number.isInteger(attended) || attended < 0) e.attended = 'Record how many attended'
    else if (attended > expected) e.attended = 'Cannot exceed expected'
    if (f.date > TODAY) e.status = 'Future sessions cannot be marked completed'
  }
  return e
}

const statusOptions: SessionStatus[] = ['Scheduled', 'Completed', 'Cancelled']

export function SessionDialog({
  open,
  onOpenChange,
  session,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  session: Session | null
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        {open && <SessionForm key={session?.id ?? 'new'} session={session} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function SessionForm({ session, onDone }: { session: Session | null; onDone: () => void }) {
  const { saveSession, deleteSession, participants } = useDemoStore()
  const [form, setForm] = useState<FormState>(() => toForm(session))
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    const next = { ...form, [key]: value }
    if (key === 'programmeId' && !session) {
      const p = programmeById(value as string)
      if (p) {
        next.facilitatorId = p.facilitatorId
        next.format = p.format
        next.time = p.time
        next.location = p.format === 'Online' ? 'Video room' : 'Riverside Community Hub, Room 2'
        next.expected = String(participants.filter((x) => x.programmeId === p.id && x.status !== 'Withdrawn').length)
      }
    }
    if (key === 'format') next.location = value === 'Online' ? 'Video room' : 'Riverside Community Hub, Room 2'
    setForm(next)
    if (submitted) setErrors(validate(next))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const result = validate(form)
    setErrors(result)
    if (Object.keys(result).length) {
      document.getElementById(`sd-${Object.keys(result)[0]}`)?.focus()
      return
    }
    const sessionNumber =
      session?.sessionNumber ?? 0
    saveSession({
      id: session?.id,
      title: form.title.trim(),
      programmeId: form.programmeId,
      sessionNumber,
      date: form.date,
      time: form.time,
      durationMins: Number(form.durationMins),
      facilitatorId: form.facilitatorId,
      format: form.format,
      location: form.location.trim(),
      status: form.status,
      expected: Number(form.expected),
      attended: form.status === 'Completed' ? Number(form.attended) : undefined,
    })
    toast.success(session ? 'Session updated' : 'Session created', { description: form.title.trim() })
    onDone()
  }

  const err = (key: keyof FormState) =>
    errors[key] ? (
      <p id={`sd-${key}-error`} className="text-xs text-destructive">
        {errors[key]}
      </p>
    ) : null
  const aria = (key: keyof FormState) => ({
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `sd-${key}-error` : undefined,
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>{session ? 'Edit session' : 'New session'}</DialogTitle>
        <DialogDescription>
          {session ? 'Update the details or record attendance for this session.' : 'Schedule a group session for one of your programmes.'}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sd-title">Session title</Label>
          <Input id="sd-title" value={form.title} onChange={(e) => update('title', e.target.value)} maxLength={80} {...aria('title')} />
          {err('title')}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sd-programmeId">Programme</Label>
            <SimpleSelect
              id="sd-programmeId"
              value={form.programmeId}
              onChange={(v) => update('programmeId', v)}
              options={programmes.map((p) => ({ value: p.id, label: p.name }))}
              placeholder="Select programme"
              invalid={!!errors.programmeId}
            />
            {err('programmeId')}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sd-facilitatorId">Facilitator</Label>
            <SimpleSelect
              id="sd-facilitatorId"
              value={form.facilitatorId}
              onChange={(v) => update('facilitatorId', v)}
              options={facilitators.map((f) => ({ value: f.id, label: f.name }))}
              placeholder="Select facilitator"
              invalid={!!errors.facilitatorId}
            />
            {err('facilitatorId')}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
            <Label htmlFor="sd-date">Date</Label>
            <Input id="sd-date" type="date" value={form.date} onChange={(e) => update('date', e.target.value)} {...aria('date')} />
            {err('date')}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sd-time">Start time</Label>
            <Input id="sd-time" type="time" value={form.time} onChange={(e) => update('time', e.target.value)} {...aria('time')} />
            {err('time')}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sd-durationMins">Duration (mins)</Label>
            <Input
              id="sd-durationMins"
              type="number"
              inputMode="numeric"
              min={15}
              max={240}
              step={15}
              value={form.durationMins}
              onChange={(e) => update('durationMins', e.target.value)}
              {...aria('durationMins')}
            />
            {err('durationMins')}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[10rem_1fr]">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sd-format">Format</Label>
            <SimpleSelect
              id="sd-format"
              value={form.format}
              onChange={(v) => update('format', v as SessionFormat)}
              options={[
                { value: 'Online', label: 'Online' },
                { value: 'In person', label: 'In person' },
              ]}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sd-location">Location</Label>
            <Input id="sd-location" value={form.location} onChange={(e) => update('location', e.target.value)} maxLength={80} {...aria('location')} />
            {err('location')}
          </div>
        </div>
        <fieldset className="flex flex-col gap-4 rounded-xl bg-secondary/60 p-4">
          <legend className="sr-only">Attendance</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sd-status">Attendance status</Label>
              <SimpleSelect
                id="sd-status"
                value={form.status}
                onChange={(v) => update('status', v as SessionStatus)}
                options={statusOptions.map((s) => ({ value: s, label: s }))}
                invalid={!!errors.status}
                className="bg-card"
              />
              {err('status')}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sd-expected">Expected</Label>
              <Input
                id="sd-expected"
                type="number"
                inputMode="numeric"
                min={0}
                max={50}
                value={form.expected}
                onChange={(e) => update('expected', e.target.value)}
                className="bg-card"
                {...aria('expected')}
              />
              {err('expected')}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sd-attended">Attended</Label>
              <Input
                id="sd-attended"
                type="number"
                inputMode="numeric"
                min={0}
                value={form.attended}
                disabled={form.status !== 'Completed'}
                onChange={(e) => update('attended', e.target.value)}
                className="bg-card"
                placeholder={form.status === 'Completed' ? '' : '—'}
                {...aria('attended')}
              />
              {err('attended')}
            </div>
          </div>
        </fieldset>
        <DialogFooter className="pt-2 sm:justify-between">
          {session ? (
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => {
                deleteSession(session.id)
                toast('Session deleted', { description: session.title })
                onDone()
              }}
            >
              Delete session
            </Button>
          ) : (
            <span />
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={onDone}>
              Cancel
            </Button>
            <Button type="submit">{session ? 'Save changes' : 'Create session'}</Button>
          </div>
        </DialogFooter>
      </form>
    </>
  )
}
