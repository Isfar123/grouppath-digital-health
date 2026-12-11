'use client'

import { useMemo, useState } from 'react'
import { BookOpen, Download, FileText, Headphones, ListChecks, NotebookPen, Search, SearchX } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { SimpleSelect } from '@/components/shared/simple-select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { programmeById, programmes, resources, type Resource, type ResourceType } from '@/lib/data'
import { formatDate } from '@/lib/format'

const typeIcons: Record<ResourceType, typeof FileText> = {
  Worksheet: NotebookPen,
  Exercise: ListChecks,
  'Session guide': BookOpen,
  Handout: FileText,
  'Audio script': Headphones,
}

const types: ResourceType[] = ['Worksheet', 'Exercise', 'Session guide', 'Handout', 'Audio script']

export function ResourcesView() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [programme, setProgramme] = useState('all')
  const [selected, setSelected] = useState<Resource | null>(null)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return resources.filter(
      (r) =>
        (type === 'all' || r.type === type) &&
        (programme === 'all' || (programme === 'general' ? r.programmeId === null : r.programmeId === programme)) &&
        (!q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)),
    )
  }, [query, type, programme])

  return (
    <>
      <PageHeader
        title="Resources"
        description="Worksheets, exercises and facilitator guides for your programmes. All materials are illustrative samples."
      />
      <div className="flex flex-col gap-3 pb-6 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resources"
            aria-label="Search resources"
            className="h-10 bg-card pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 md:flex">
          <SimpleSelect
            value={type}
            onChange={setType}
            ariaLabel="Filter by type"
            options={[{ value: 'all', label: 'All types' }, ...types.map((t) => ({ value: t, label: t }))]}
            className="h-10 bg-card md:w-44"
          />
          <SimpleSelect
            value={programme}
            onChange={setProgramme}
            ariaLabel="Filter by programme"
            options={[
              { value: 'all', label: 'All programmes' },
              { value: 'general', label: 'General guidance' },
              ...programmes.map((p) => ({ value: p.id, label: p.name })),
            ]}
            className="h-10 bg-card md:w-56"
          />
        </div>
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border bg-card px-6 py-16 text-center">
          <SearchX className="size-8 text-muted-foreground" aria-hidden />
          <p className="font-medium text-foreground">No resources found</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((r) => {
            const Icon = typeIcons[r.type]
            return (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setSelected(r)}
                  className="flex h-full w-full flex-col gap-4 rounded-2xl border bg-card p-5 text-left shadow-[0_1px_2px_rgba(19,40,74,0.04)] transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-teal-soft text-teal">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <Badge variant="secondary">{r.audience}</Badge>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h2 className="font-semibold text-foreground text-pretty">{r.title}</h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                  </div>
                  <p className="mt-auto flex flex-wrap gap-x-3 border-t pt-4 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{r.type}</span>
                    <span>{r.programmeId ? programmeById(r.programmeId)?.shortName : 'General'}</span>
                    <span>
                      {r.format} · {r.pages} {r.pages === 1 ? 'page' : 'pages'}
                    </span>
                  </p>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selected && (
            <>
              <SheetHeader>
                <span className="text-xs font-medium tracking-wide text-teal uppercase">{selected.type}</span>
                <SheetTitle className="text-xl">{selected.title}</SheetTitle>
                <SheetDescription>{selected.description}</SheetDescription>
              </SheetHeader>
              <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4">
                <dl className="grid grid-cols-2 gap-4 rounded-xl bg-secondary p-4 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Programme</dt>
                    <dd className="font-medium text-foreground">
                      {selected.programmeId ? programmeById(selected.programmeId)?.name : 'General guidance'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Audience</dt>
                    <dd className="font-medium text-foreground">{selected.audience}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Format</dt>
                    <dd className="font-medium text-foreground">
                      {selected.format} · {selected.pages} pp
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Last updated</dt>
                    <dd className="font-medium text-foreground">{formatDate(selected.updated)}</dd>
                  </div>
                </dl>
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-semibold text-foreground">Preview</h3>
                  <ol className="flex flex-col gap-2">
                    {selected.body.map((line, i) => (
                      <li key={i} className="flex gap-3 text-sm leading-relaxed text-foreground">
                        <span className="text-muted-foreground tabular-nums">{i + 1}.</span>
                        {line}
                      </li>
                    ))}
                  </ol>
                </div>
                <p className="rounded-xl border border-dashed p-3 text-xs leading-relaxed text-muted-foreground">
                  Sample content for demonstration only. Not clinically validated and not a substitute for professional advice.
                </p>
              </div>
              <SheetFooter>
                <Button onClick={() => toast('Downloads are disabled in this demonstrator.')}>
                  <Download aria-hidden /> Download {selected.format}
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
