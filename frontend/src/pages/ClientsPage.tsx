import { useCallback, useState, type FormEvent } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { ListState } from '../components/ui/ListState'
import { useList } from '../hooks/useList'
import { api, type Client } from '../lib/api'

export function ClientsPage() {
  const load = useCallback(() => api.clients.list(), [])
  const { items: clients, loading, error, reload, setItems } = useList(load)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) return

    setSaving(true)
    setFormError('')
    try {
      const created = await api.clients.create({
        name: trimmedName,
        email: email.trim() || undefined,
      })
      setName('')
      setEmail('')
      setItems((prev) => [created, ...prev])
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Не удалось добавить клиента')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Клиенты" />
      <ListState loading={loading} error={error} empty={!loading && !error && clients.length === 0} onRetry={reload} />
      <form onSubmit={onCreate} className="mb-6 space-y-2">
        <input
          required
          disabled={saving}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Название / имя"
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none disabled:opacity-50"
        />
        <input
          disabled={saving}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none disabled:opacity-50"
        />
        {formError && (
          <p className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {formError}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-white py-3 text-sm font-semibold text-black disabled:opacity-60"
        >
          {saving ? 'Сохраняем…' : 'Добавить клиента'}
        </button>
      </form>
      <ul className="space-y-3">
        {clients.map((c) => (
          <li key={c.id} className="flex items-center gap-4 rounded-3xl bg-[#1c1c1e] p-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2c2c2e] text-xl">
              {c.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold truncate">{c.name}</p>
              <p className="text-sm text-[#8e8e93] truncate">{c.email ?? c.company ?? '—'}</p>
            </div>
            <button
              type="button"
              onClick={() => api.clients.remove(c.id).then(() => reload())}
              className="text-xs text-red-400"
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
