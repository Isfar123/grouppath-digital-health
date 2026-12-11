import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  back,
}: {
  title: string
  description?: React.ReactNode
  eyebrow?: string
  actions?: React.ReactNode
  back?: { href: string; label: string }
}) {
  return (
    <header className="flex flex-col gap-4 pb-8 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-2">
        {back && (
          <Link
            href={back.href}
            className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-4" aria-hidden />
            {back.label}
          </Link>
        )}
        {eyebrow && (
          <p className="text-xs font-semibold tracking-widest text-teal uppercase">{eyebrow}</p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-balance text-foreground md:text-3xl">{title}</h1>
        {description && <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
