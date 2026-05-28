import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { ListState } from '../components/ui/ListState'
import { useList } from '../hooks/useList'
import { api } from '../lib/api'
import { formatTime } from '../lib/format'

const emojiByType: Record<string, string> = {
  lead: '💼',
  task: '✅',
  win: '🎉',
  client: '🤝',
}

export function FeedPage() {
  const load = useCallback(() => api.activities.list(), [])
  const { items, loading, error, reload } = useList(load)

  return (
    <>
      <PageHeader title="Лента" />
      <ListState
        loading={loading}
        error={error}
        empty={!loading && !error && items.length === 0}
        onRetry={reload}
      />
      {!loading && !error && items.length > 0 && (
      <>
      <p className="mb-4 text-xs font-semibold tracking-widest text-[#8e8e93]">СЕГОДНЯ</p>
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2c2c2e] text-lg">
              {emojiByType[item.activity_type] ?? '📌'}
            </span>
            <div className="min-w-0 flex-1 border-b border-white/5 pb-4">
              <p className="text-sm leading-relaxed">{item.message}</p>
              <p className="mt-1 text-xs text-[#8e8e93]">{formatTime(item.created_at)}</p>
            </div>
          </li>
        ))}
      </ul>
      </>
      )}
      <Link
        to="/app/clients"
        className="gradient-gold mt-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg"
        aria-label="Клиенты"
      >
        <Users className="text-black" size={22} />
      </Link>
    </>
  )
}
