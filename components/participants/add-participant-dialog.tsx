'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
import { Textarea } from '@/components/ui/textarea'
import { programmes, TODAY } from '@/lib/data'

interface FormState {
  firstName: string
  lastName: string
  email: string
  programmeId: string
  enrolledOn: string
  notes: string
  consent: boolean
}

type Errors = Partial<Record<keyof FormState, string>>

const empty: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  programmeId: '',
  enrolledOn: TODAY,
  notes: '',
  consent: false,
}

const openProgrammes = programmes.filter((p) => p.status !== 'Completed')

function validate(form: FormState, existingEmails: string[]): Errors {
  const errors: Errors = {}
  const nameRule = /^[\p{L}' -]+$/u
  if (!form.firstName.trim()) errors.firstName = 'Enter a first name'
  else if (form.firstName.length > 50 || !nameRule.test(form.firstName.trim())) errors.firstName = 'Use letters, spaces, hyphens or apostrophes'
  if (!form.lastName.trim()) errors.lastName = 'Enter a last name'
  else if (form.lastName.length > 50 || !nameRule.test(form.lastName.trim())) errors.lastName = 'Use letters, spaces, hyphens or apostrophes'
  const email = form.email.trim().toLowerCase()
  if (!email) errors.email = 'Enter an email address'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address, like name@example.com'
  else if (existingEmails.includes(email)) errors.email = 'A participant with this email is already enrolled'
  if (!form.programmeId) errors.programmeId = 'Choose a programme'
  if (!form.enrolledOn) errors.enrolledOn = 'Choose an enrolment date'
  else if (form.enrolledOn > TODAY) errors.enrolledOn = 'Enrolment date cannot be in the future'
  if (form.notes.length > 300) errors.notes = 'Keep notes under 300 characters'
  if (!form.consent) errors.consent = 'Confirm the participant has agreed to join the group'
  return errors
}

export function AddParticipantDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { participants, addParticipant } = useDemoStore()
  const router = useRouter()
  const [form, setForm] = useState<FormState>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)

  const existingEmails = participants.map((p) => p.email.toLowerCase())

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    const next = { ...form, [key]: value }
    setForm(next)
    if (submitted) setErrors(validate(next, existingEmails))
  }

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      setForm(empty)
      setErrors({})
      setSubmitted(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const result = validate(form, existingEmails)
    setErrors(result)
    if (Object.keys(result).length) {
      const first = Object.keys(result)[0]
      document.getElementById(`ap-${first}`)?.focus()
      return
    }
    const created = addParticipant({
      name: `${form.firstName.trim()} ${form.lastName.trim()}`,
      email: form.email.trim().toLowerCase(),
      programmeId: form.programmeId,
      enrolledOn: form.enrolledOn,
      status: 'Active',
      engagement: 'Medium',
      notes: form.notes.trim() || undefined,
    })
    toast.success(`${created.name} added`, {
      description: `Enrolled in ${programmes.find((p) => p.id === created.programmeId)?.name}`,
      action: { label: 'View profile', onClick: () => router.push(`/participants/${created.id}`) },
    })
    close(false)
  }

  const fieldError = (key: keyof FormState) =>
    errors[key] ? (
      <p id={`ap-${key}-error`} className="text-xs text-destructive">
        {errors[key]}
      </p>
    ) : null

  const describedBy = (key: keyof FormState) => (errors[key] ? `ap-${key}-error` : undefined)

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add participant</DialogTitle>
          <DialogDescription>
            Enrol a new participant in a group programme. This demonstrator stores data in your browser session only.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ap-firstName">First name</Label>
              <Input
                id="ap-firstName"
                value={form.firstName}
                onChange={(e) => update('firstName', e.target.value)}
                aria-invalid={!!errors.firstName}
                aria-describedby={describedBy('firstName')}
                autoComplete="off"
                maxLength={50}
              />
              {fieldError('firstName')}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ap-lastName">Last name</Label>
              <Input
                id="ap-lastName"
                value={form.lastName}
                onChange={(e) => update('lastName', e.target.value)}
                aria-invalid={!!errors.lastName}
                aria-describedby={describedBy('lastName')}
                autoComplete="off"
                maxLength={50}
              />
              {fieldError('lastName')}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ap-email">Email</Label>
            <Input
              id="ap-email"
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              aria-invalid={!!errors.email}
              aria-describedby={describedBy('email')}
              autoComplete="off"
              placeholder="name@example.com"
            />
            {fieldError('email')}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ap-programmeId">Programme</Label>
              <SimpleSelect
                id="ap-programmeId"
                value={form.programmeId}
                onChange={(v) => update('programmeId', v)}
                options={openProgrammes.map((p) => ({ value: p.id, label: p.name }))}
                placeholder="Select programme"
                invalid={!!errors.programmeId}
              />
              {fieldError('programmeId')}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ap-enrolledOn">Enrolment date</Label>
              <Input
                id="ap-enrolledOn"
                type="date"
                max={TODAY}
                value={form.enrolledOn}
                onChange={(e) => update('enrolledOn', e.target.value)}
                aria-invalid={!!errors.enrolledOn}
                aria-describedby={describedBy('enrolledOn')}
              />
              {fieldError('enrolledOn')}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between">
              <Label htmlFor="ap-notes">Facilitator notes (optional)</Label>
              <span className="text-xs text-muted-foreground tabular-nums">{form.notes.length}/300</span>
            </div>
            <Textarea
              id="ap-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              aria-invalid={!!errors.notes}
              aria-describedby={describedBy('notes')}
              placeholder="Access needs, preferred contact times…"
            />
            {fieldError('notes')}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ap-consent" className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
              <input
                id="ap-consent"
                type="checkbox"
                checked={form.consent}
                onChange={(e) => update('consent', e.target.checked)}
                aria-invalid={!!errors.consent}
                aria-describedby={describedBy('consent')}
                className="mt-1 size-4 accent-primary"
              />
              The participant has agreed to join this group and understands how their attendance is recorded.
            </label>
            {fieldError('consent')}
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button type="submit">Add participant</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
