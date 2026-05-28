/** Сегментированный прогресс как в макете привычек */
export function SegmentedProgress({
  value,
  total = 7,
  accent = '#64d2ff',
}: {
  value: number
  total?: number
  accent?: string
}) {
  return (
    <div className="flex gap-1" role="progressbar" aria-valuenow={value} aria-valuemax={total}>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className="h-2 flex-1 rounded-full transition-colors"
          style={{ background: i < value ? accent : 'rgba(255,255,255,0.08)' }}
        />
      ))}
    </div>
  )
}
