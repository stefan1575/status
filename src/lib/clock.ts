// The app's one clock, and the one way a time is written. Code that needs the time is given it as
// an argument, so a test passes the time it wants; only the app's entry points call now().

export const now = (): Date => new Date()

// One language and a time zone that's given, never the machine's own: the server's page and the
// browser's then say the same thing, wherever each one runs.
const LANGUAGE = 'en-US'

/** "Dec 9, 2026" */
export function formatDay(at: Date, timeZone: string): string {
  return new Intl.DateTimeFormat(LANGUAGE, {
    dateStyle: 'medium',
    timeZone,
  }).format(at)
}

/** "Dec 9, 2026, 3:04 PM" */
export function formatMoment(at: Date, timeZone: string): string {
  return new Intl.DateTimeFormat(LANGUAGE, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(at)
}

/** The moment `days` whole days before `now`: the start of a "last 7 days". */
export function daysBefore(now: Date, days: number): Date {
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
}

/** A stored timestamp as a Date. */
export function parseTimestamp(iso: string): Date {
  const at = new Date(iso)
  if (Number.isNaN(at.getTime())) throw new Error(`Not a timestamp: ${iso}`)
  return at
}
