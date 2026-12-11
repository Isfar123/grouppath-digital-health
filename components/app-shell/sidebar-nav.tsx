'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  FileText,
  LayoutGrid,
  Layers,
  LineChart as LineChartIcon,
  ListChecks,
  Settings,
  Target,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export const navItems = [
  { href: '/', label: 'Overview', icon: LayoutGrid },
  { href: '/participants', label: 'Participants', icon: Users },
  { href: '/programmes', label: 'Programmes', icon: Layers },
  { href: '/sessions', label: 'Sessions', icon: CalendarDays },
  { href: '/resources', label: 'Resources', icon: BookOpen },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/reports', label: 'Reports', icon: FileText },
]

export const insightItems = [
  { href: '/outcomes', label: 'Outcomes Analytics', icon: Target },
  { href: '/assessments', label: 'Assessment Trends', icon: LineChartIcon },
  { href: '/action-centre', label: 'Action Centre', icon: ListChecks },
]

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  const renderLink = (item: (typeof navItems)[number]) => {
    const active = isActive(item.href)
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={cn(
            'group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none',
            active
              ? 'bg-sidebar-accent text-sidebar-accent-foreground'
              : 'text-sidebar-muted hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
          )}
        >
          <item.icon
            className={cn('size-4', active ? 'text-sidebar-primary' : 'text-sidebar-muted group-hover:text-sidebar-foreground')}
            aria-hidden
          />
          {item.label}
        </Link>
      </li>
    )
  }

  return (
    <nav aria-label="Main" className="flex flex-1 flex-col justify-between gap-6">
      <div className="flex flex-col gap-2">
        <p className="px-3 text-[11px] font-semibold tracking-widest text-sidebar-muted/80 uppercase">Workspace</p>
        <ul className="flex flex-col gap-0.5">{navItems.map(renderLink)}</ul>
        <p className="mt-4 px-3 text-[11px] font-semibold tracking-widest text-sidebar-muted/80 uppercase">Insights</p>
        <ul className="flex flex-col gap-0.5">{insightItems.map(renderLink)}</ul>
      </div>
      <ul className="flex flex-col gap-0.5">
        {renderLink({ href: '/settings', label: 'Settings', icon: Settings })}
      </ul>
    </nav>
  )
}
