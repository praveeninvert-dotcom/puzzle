import { cn } from '@/lib/utils/cn'

interface LoadingSkeletonProps {
  className?: string
  id?: string
}

export function LoadingSkeleton({ className, id }: LoadingSkeletonProps) {
  return (
    <div
      id={id}
      // Doubles as the skip-link's landing target while the puzzle loads, so it
      // must stay focusable and announced rather than aria-hidden (WAI-ARIA
      // forbids aria-hidden on a focusable element).
      tabIndex={id ? -1 : undefined}
      aria-hidden={id ? undefined : 'true'}
      aria-label={id ? 'Loading puzzle' : undefined}
      className={cn('animate-pulse rounded-xl bg-surface-2 w-full aspect-[2/1]', className)}
    />
  )
}
