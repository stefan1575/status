// A time is written the same way wherever the code runs: in the zone it's given.
import { describe, expect, it } from 'vitest'

import {
  daysBefore,
  formatDay,
  formatMoment,
  parseTimestamp,
} from '@/lib/clock'

const at = new Date('2026-12-09T23:30:00Z')

describe('writing a time', () => {
  it('writes the day in the zone given, which can be the next day or the one before', () => {
    expect(formatDay(at, 'UTC')).toBe('Dec 9, 2026')
    expect(formatDay(at, 'Asia/Manila')).toBe('Dec 10, 2026')
    expect(formatDay(at, 'America/Chicago')).toBe('Dec 9, 2026')
  })

  it('writes the moment in the zone given', () => {
    expect(formatMoment(at, 'UTC')).toMatch(/^Dec 9, 2026, 11:30\sPM$/)
    expect(formatMoment(at, 'America/Chicago')).toMatch(
      /^Dec 9, 2026, 5:30\sPM$/,
    )
  })
})

describe('a period', () => {
  it("starts a whole number of days before the time it's given", () => {
    expect(daysBefore(at, 7).toISOString()).toBe('2026-12-02T23:30:00.000Z')
  })
})

describe('a stored timestamp', () => {
  it("becomes a Date, and what isn't one is refused", () => {
    expect(parseTimestamp('2026-12-09T23:30:00+00:00').getTime()).toBe(
      at.getTime(),
    )
    expect(() => parseTimestamp('soon')).toThrow('Not a timestamp: soon')
  })
})
