import { cn } from '@/lib/utils/cn'

interface LoadingSkeletonProps {
  className?: string
}

export function LoadingSkeleton({ className }: LoadingSkeletonProps) {
  return (
    <div
      className={cn('animate-pulse rounded-xl bg-surface-2 w-full aspect-[2/1]', className)}
      aria-hidden="true"
    />
  )
}
