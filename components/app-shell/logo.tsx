import Link from 'next/link'

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none">
      <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
          <path d="M5 18c3 0 4-3 7-6s4-6 7-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="5" cy="18" r="2" fill="currentColor" />
          <circle cx="19" cy="6" r="2" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight text-sidebar-accent-foreground">GroupPath</span>
        <span className="mt-1 text-[10px] font-medium tracking-widest text-sidebar-muted uppercase">Programme suite</span>
      </span>
    </Link>
  )
}
