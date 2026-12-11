import { SidebarNav } from './sidebar-nav'
import { MobileHeader } from './mobile-header'
import { Logo } from './logo'
import { UserCard } from './user-card'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar text-sidebar-foreground lg:flex print:hidden">
        <div className="flex h-16 items-center px-6">
          <Logo />
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
          <SidebarNav />
        </div>
        <div className="border-t border-sidebar-border p-3">
          <UserCard />
        </div>
      </aside>
      <MobileHeader />
      <main className="lg:pl-64 print:pl-0">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-10 print:max-w-none print:p-0">{children}</div>
        <footer className="mx-auto max-w-7xl px-4 pb-8 text-xs leading-relaxed text-muted-foreground md:px-8">
          GroupPath is an independent portfolio demonstrator. It is not affiliated with any healthcare provider,
          does not provide clinical advice, and all people and data shown are fictional.
        </footer>
      </main>
    </div>
  )
}
