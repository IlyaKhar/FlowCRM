import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Plus } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { ListState } from '../components/ui/ListState'
import { SegmentedProgress } from '../components/ui/SegmentedProgress'
import { api, type Lead, type Stats } from '../lib/api'
import { formatMoney } from '../lib/format'

export function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const s = await api.stats()
      setStats(s)
      const l = await api.leads.list()
      setLeads(l)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const main = leads[0]
  const grid = leads.slice(1, 3)

  return (
    <>
      <PageHeader
        title="Главная"
        action={
          <Link
            to="/app/leads"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
            aria-label="Новая сделка"
          >
            <Plus size={20} />
          </Link>
        }
      />

      <ListState loading={loading} error={error} onRetry={() => void load()} />

      {main && (
        <article className="glass mb-4 rounded-3xl p-5">
          <div className="flex items-start justify-between">
            <span className="text-2xl">💼</span>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#64d2ff]/20 text-[#64d2ff]"
              aria-label="Отметить"
            >
              ✓
            </button>
          </div>
          <h2 className="mt-4 text-lg font-semibold">{main.title}</h2>
          <p className="text-sm text-[#8e8e93]">{formatMoney(Number(main.amount))}</p>
          <div className="mt-4">
            <SegmentedProgress value={main.progress ?? 0} />
          </div>
          <p className="mt-3 flex items-center gap-1 text-sm text-[#8e8e93]">
            <Flame size={14} className="text-orange-400" />
            {stats?.leads_won ?? 0} выиграно
          </p>
        </article>
      )}

      <div className="grid grid-cols-2 gap-3">
        {grid.map((lead, i) => (
          <article
            key={lead.id}
            className={`rounded-3xl p-4 ${i === 0 ? 'gradient-teal' : 'gradient-copper'}`}
          >
            <span className="text-xl">{i === 0 ? '🌙' : '🏋️'}</span>
            <h3 className="mt-6 text-sm font-semibold leading-snug">{lead.title}</h3>
            <div className="mt-4">
              <SegmentedProgress
                value={lead.progress ?? 0}
                accent={i === 0 ? '#5eead4' : '#fdba74'}
              />
            </div>
          </article>
        ))}
      </div>

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-2xl font-bold">{stats.leads_active}</p>
            <p className="text-xs text-[#8e8e93]">Активных сделок</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-2xl font-bold">{formatMoney(stats.pipeline_sum)}</p>
            <p className="text-xs text-[#8e8e93]">В воронке</p>
          </div>
        </div>
      )}

      <Link
        to="/app/clients"
        className="mt-6 flex items-center justify-between rounded-full bg-[#2c2c2e] px-5 py-4 text-sm font-medium"
      >
        <span>+ Пригласить клиента</span>
        <span className="flex -space-x-2">
          {['🧑', '👩', '🧔'].map((e) => (
            <span
              key={e}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1c1c1e] text-sm"
            >
              {e}
            </span>
          ))}
        </span>
      </Link>
    </>
  )
}
