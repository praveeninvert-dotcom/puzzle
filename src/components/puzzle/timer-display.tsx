interface TimerDisplayProps {
  formattedTime: string
  className?: string
}

const DEFAULT_CLASS =
  'rounded-full bg-black/40 px-3 py-1 text-sm font-mono text-white shadow-sm backdrop-blur-[8px] tabular-nums'

export function TimerDisplay({ formattedTime, className }: TimerDisplayProps) {
  return (
    <div role="timer" aria-label={`Elapsed time: ${formattedTime}`} aria-live="off" className={className ?? DEFAULT_CLASS}>
      {formattedTime}
    </div>
  )
}
