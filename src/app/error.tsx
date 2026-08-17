'use client'

import { useEffect } from 'react'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[app/error]', error)
  }, [error])

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-3 p-8 text-center rounded-xl bg-error-bg border border-error/20 max-w-sm"
      >
        <p className="text-base font-medium text-error">Something went wrong</p>
        <p className="text-sm text-text-secondary">The puzzle hit an unexpected error. You can try reloading it.</p>
        <button
          type="button"
          onClick={reset}
          className="px-4 py-2 text-sm rounded-lg bg-purple text-white hover:bg-purple-light transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
