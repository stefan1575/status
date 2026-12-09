// The errors showError() was given, on every page, each until it's dismissed.
import { useSyncExternalStore } from 'react'

import { dismissError, errors } from '@/lib/show-error'

import { ActionButton } from './action'

const NONE: readonly string[] = []

export function Errors() {
  const shown = useSyncExternalStore(errors.subscribe, errors.read, () => NONE)
  return (
    <div
      role="alert"
      className="fixed right-4 top-4 z-50 flex w-80 flex-col gap-2"
    >
      {shown.map((message, index) => (
        <div
          key={`${String(index)}-${message}`}
          className="flex items-start gap-3 rounded-md border border-red-800 bg-white p-3 text-sm text-red-800 shadow"
        >
          <p className="flex-1">{message}</p>
          <ActionButton
            type="button"
            className="font-medium underline"
            onClick={() => dismissError(index)}
          >
            Dismiss
          </ActionButton>
        </div>
      ))}
    </div>
  )
}
