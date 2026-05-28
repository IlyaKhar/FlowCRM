import { formatDateHeader } from '../../lib/format'

export function PageHeader({
  title,
  action,
}: {
  title: string
  action?: React.ReactNode
}) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8e8e93]">
          {formatDateHeader()}
        </p>
        <h1 className="mt-1 text-[2rem] font-bold leading-tight tracking-tight">{title}</h1>
      </div>
      {action}
    </header>
  )
}
