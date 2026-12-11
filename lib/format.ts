const cache = new Map<string, Intl.DateTimeFormat>()

function formatter(opts: Intl.DateTimeFormatOptions) {
  const key = JSON.stringify(opts)
  let f = cache.get(key)
  if (!f) {
    f = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...opts })
    cache.set(key, f)
  }
  return f
}

export function toDate(iso: string) {
  return new Date(iso.length <= 10 ? `${iso}T00:00:00Z` : `${iso}:00Z`)
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return formatter(opts).format(toDate(iso))
}

export function formatTimeRange(time: string, durationMins: number) {
  const [h, m] = time.split(':').map(Number)
  const end = h * 60 + m + durationMins
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${time}–${pad(Math.floor(end / 60) % 24)}:${pad(end % 60)}`
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function relativeTime(iso: string, nowIso: string) {
  const diffMins = Math.round((toDate(nowIso).getTime() - toDate(iso).getTime()) / 60000)
  if (diffMins < 60) return `${diffMins}m ago`
  const hours = Math.round(diffMins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return days === 1 ? 'Yesterday' : `${days} days ago`
}
