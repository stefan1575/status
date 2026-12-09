// What a failed action tells the person: the failure's own words. <Errors /> in the root layout
// shows them on every page.

let shown: readonly string[] = []
const watchers = new Set<() => void>()

const set = (next: readonly string[]) => {
  shown = next
  for (const tell of watchers) tell()
}

export function showError(error: unknown) {
  set([...shown, error instanceof Error ? error.message : String(error)])
}

export function dismissError(index: number) {
  set(shown.filter((_, at) => at !== index))
}

/** For useSyncExternalStore. */
export const errors = {
  subscribe: (tell: () => void) => {
    watchers.add(tell)
    return () => watchers.delete(tell)
  },
  read: () => shown,
}
