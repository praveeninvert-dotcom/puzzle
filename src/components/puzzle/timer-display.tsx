interface TimerDisplayProps {
  formattedTime: string
  className?: string
}

const DEFAULT_CLASS =
  'rounded-full bg-white/90 px-3 py-1 text-sm font-mono text-text-primary shadow-sm backdrop-blur-[4px] tabular-nums'

export function TimerDisplay({ formattedTime, className }: TimerDisplayProps) {
  return (
    <div role="timer" aria-label={`Elapsed time: ${formattedTime}`} aria-live="off" className={className ?? DEFAULT_CLASS}>
      {formattedTime}
    </div>
  )
}
