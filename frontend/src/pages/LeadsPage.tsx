import { useCallback, useState, type FormEvent } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { ListState } from '../components/ui/ListState'
import { SegmentedProgress } from '../components/ui/SegmentedProgress'
import { useList } from '../hooks/useList'
import { api, type Lead } from '../lib/api'
import { formatMoney } from '../lib/format'

const statuses = ['new', 'contact', 'proposal', 'won', 'lost'] as const

const statusLabels: Record<(typeof statuses)[number], string> = {
  new: 'Новая',
  contact: 'Контакт',
  proposal: 'КП',
  won: 'Выиграна',
  lost: 'Проиграна',
}

function isDealClosed(lead: Lead) {
  return lead.status === 'won' || lead.status === 'lost'
}

export function LeadsPage() {
  const load = useCallback(() => api.leads.list(), [])
  const { items: leads, loading, error, reload, setItems } = useList(load)
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    setFormError('')
    try {
      const created = await api.leads.create({
        title: title.trim(),
        status: 'new',
        progress: 1,
        amount: 0,
        priority: 'medium',
      })
      setTitle('')
      setItems((prev) => [created, ...prev])
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Не удалось создать сделку')
    } finally {
      setSaving(false)
    }
  }

  async function bumpProgress(lead: Lead) {
    if (isDealClosed(lead)) return
    const next = Math.min(7, (lead.progress ?? 0) + 1)
    setItems((prev) => prev.map((l) => (l.id === lead.id ? { ...l, progress: next } : l)))
    try {
      await api.leads.update(lead.id, { progress: next })
    } catch {
      void reload()
    }
  }

  /** Кружок: завершить (won) или вернуть в работу */
  async function completeDeal(lead: Lead) {
    if (lead.status === 'lost') return

    const reopen = lead.status === 'won'
    const nextStatus = reopen ? 'proposal' : 'won'
    const nextProgress = reopen ? Math.min(6, lead.progress ?? 5) : 7

    setItems((prev) =>
      prev.map((l) =>
        l.id === lead.id ? { ...l, status: nextStatus, progress: nextProgress } : l,
      ),
    )
    try {
      await api.leads.update(lead.id, { status: nextStatus, progress: nextProgress })
    } catch {
      void reload()
    }
  }

  async function changeStatus(lead: Lead, status: string) {
    setItems((prev) => prev.map((l) => (l.id === lead.id ? { ...l, status } : l)))
    try {
      await api.leads.update(lead.id, { status })
    } catch {
      void reload()
    }
  }

  return (
    <>
      <PageHeader title="Сделки" />
      <ListState loading={loading} error={error} onRetry={reload} />
      {formError && <p className="mb-4 text-sm text-red-400">{formError}</p>}
      <form onSubmit={onCreate} className="mb-6 flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Новая сделка"
          disabled={saving}
          className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-[#64d2ff] disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded-2xl bg-[#64d2ff] px-4 py-3 text-sm font-semibold text-black disabled:opacity-60"
        >
          +
        </button>
      </form>
      <ul className="space-y-3">
        {leads.map((lead) => {
          const closed = isDealClosed(lead)
          return (
            <li
              key={lead.id}
              className={`glass rounded-3xl p-4 ${closed ? 'opacity-80' : ''}`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => completeDeal(lead)}
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                    lead.status === 'won'
                      ? 'border-[#64d2ff] bg-[#64d2ff] text-black'
                      : lead.status === 'lost'
                        ? 'border-[#8e8e93] bg-[#8e8e93] text-black'
                        : 'border-white/25'
                  }`}
                  aria-label={closed ? 'Вернуть в работу' : 'Завершить сделку'}
                >
                  {lead.status === 'won' ? '✓' : lead.status === 'lost' ? '×' : ''}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3
                        className={`font-semibold truncate ${
                          closed ? 'text-[#8e8e93] line-through decoration-[#636366]' : ''
                        }`}
                      >
                        {lead.title}
                      </h3>
                      <p className={`text-sm ${closed ? 'text-[#636366]' : 'text-[#8e8e93]'}`}>
                        {formatMoney(Number(lead.amount))}
                      </p>
                    </div>
                    <select
                      value={lead.status}
                      onChange={(e) => changeStatus(lead, e.target.value)}
                      className="shrink-0 rounded-xl bg-black/40 px-2 py-1 text-xs"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {statusLabels[s]}
                        </option>
                      ))}
                    </select>
                  </div>
                  {!closed && (
                    <button
                      type="button"
                      onClick={() => bumpProgress(lead)}
                      className="mt-3 w-full text-left"
                    >
                      <SegmentedProgress value={lead.progress ?? 0} />
                      <span className="mt-1 block text-xs text-[#8e8e93]">Тап — +1 этап</span>
                    </button>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
