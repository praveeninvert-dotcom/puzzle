interface TimerDisplayProps {
  formattedTime: string
  className?: string
}

export function TimerDisplay({ formattedTime, className }: TimerDisplayProps) {
  return (
    <div
      role="timer"
      aria-label={`Elapsed time: ${formattedTime}`}
      aria-live="off"
      className={className ?? 'text-sm font-medium text-text-secondary tabular-nums'}
    >
      {formattedTime}
    </div>
  )
}
