import { cn } from '@/lib/utils/cn'

interface ErrorStateProps {
  onRetry: () => void
  message?: string
  className?: string
  id?: string
}

export function ErrorState({ onRetry, message, className, id }: ErrorStateProps) {
  return (
    <div
      id={id}
      // Doubles as the skip-link's landing target when the puzzle fails to
      // load, so it needs to be programmatically focusable.
      tabIndex={id ? -1 : undefined}
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 p-8 text-center rounded-xl bg-error-bg border border-error/20',
        className,
      )}
    >
      <p className="text-base font-medium text-error">Couldn&apos;t load puzzle assets</p>
      <p className="text-sm text-text-secondary">{message ?? 'Check your connection and try again.'}</p>
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 text-sm rounded-lg bg-purple text-white hover:bg-purple-light transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Retry
      </button>
    </div>
  )
}
