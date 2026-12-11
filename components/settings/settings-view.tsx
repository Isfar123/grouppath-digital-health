'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { facilitators } from '@/lib/data'

const notificationOptions = [
  { id: 'missed', label: 'Missed sessions', description: 'Alert me when a participant misses two sessions in a row.', default: true },
  { id: 'enrol', label: 'New enrolments', description: 'Notify me when someone joins one of my programmes.', default: true },
  { id: 'digest', label: 'Weekly digest', description: 'A Monday summary of attendance and upcoming sessions.', default: false },
]

export function SettingsView() {
  const [org, setOrg] = useState('Riverside Community Wellbeing (demo)')
  const [toggles, setToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(notificationOptions.map((o) => [o.id, o.default])),
  )

  return (
    <>
      <PageHeader title="Settings" description="Workspace preferences for this demonstrator. Changes are not saved." />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Organisation">
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!org.trim()) return toast.error('Organisation name is required')
              toast.success('Organisation details saved for this session')
            }}
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="org-name">Organisation name</Label>
              <Input id="org-name" value={org} onChange={(e) => setOrg(e.target.value)} maxLength={80} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="org-region">Service region</Label>
              <Input id="org-region" defaultValue="North district" maxLength={60} />
            </div>
            <Button type="submit" className="w-fit">
              Save changes
            </Button>
          </form>
        </Panel>

        <Panel title="Notifications">
          <ul className="flex flex-col gap-5">
            {notificationOptions.map((o) => (
              <li key={o.id} className="flex items-start justify-between gap-6">
                <div className="flex flex-col gap-0.5">
                  <Label htmlFor={`n-${o.id}`}>{o.label}</Label>
                  <p className="text-sm text-muted-foreground">{o.description}</p>
                </div>
                <Switch
                  id={`n-${o.id}`}
                  checked={toggles[o.id]}
                  onCheckedChange={(v) => setToggles((t) => ({ ...t, [o.id]: v }))}
                />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Team" description="Facilitators with access to this workspace" className="xl:col-span-2" bodyClassName="px-0 pb-2 md:px-0">
          <ul className="divide-y">
            {facilitators.map((f, i) => (
              <li key={f.id} className="flex items-center gap-3 px-5 py-3.5 md:px-6">
                <PersonAvatar name={f.name} size="sm" />
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-medium text-foreground">{f.name}</span>
                  <span className="text-xs text-muted-foreground">{f.role}</span>
                </div>
                <Badge variant={i === 0 ? 'default' : 'secondary'}>{i === 0 ? 'Admin' : 'Facilitator'}</Badge>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  )
}
