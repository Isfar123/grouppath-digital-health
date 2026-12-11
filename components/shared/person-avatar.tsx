import { cn } from '@/lib/utils'
import { initials } from '@/lib/format'

const palettes = ['bg-teal-soft text-accent-foreground', 'bg-primary/8 text-primary', 'bg-secondary text-muted-foreground']

export function PersonAvatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const palette = palettes[name.length % palettes.length]
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        size === 'sm' && 'size-7 text-[11px]',
        size === 'md' && 'size-9 text-xs',
        size === 'lg' && 'size-14 text-base',
        palette,
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}
