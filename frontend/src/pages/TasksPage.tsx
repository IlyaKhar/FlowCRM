import { useCallback, useState, type FormEvent } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { ListState } from '../components/ui/ListState'
import { useList } from '../hooks/useList'
import { api, type Task } from '../lib/api'

export function TasksPage() {
  const load = useCallback(() => api.tasks.list(), [])
  const { items: tasks, loading, error, reload, setItems } = useList(load)
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    setSaving(true)
    try {
      const created = await api.tasks.create({ title: trimmed, completed: false })
      setTitle('')
      setItems((prev) => [created, ...prev])
    } finally {
      setSaving(false)
    }
  }

  /** Завершить задачу — сразу зачёркиваем, потом синхрон с API */
  async function toggle(task: Task) {
    const next = !task.completed
    setItems((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: next } : t)))
    try {
      await api.tasks.update(task.id, { completed: next })
    } catch {
      setItems((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: !next } : t)))
    }
  }

  return (
    <>
      <PageHeader title="Задачи" />
      <ListState
        loading={loading}
        error={error}
        empty={!loading && !error && tasks.length === 0}
        onRetry={reload}
      />
      <form onSubmit={onCreate} className="mb-6 flex gap-2">
        <input
          required
          disabled={saving}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Новая задача"
          className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black disabled:opacity-60"
        >
          +
        </button>
      </form>
      {!loading && !error && (
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => toggle(task)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-4 text-left transition ${
                  task.completed ? 'bg-white/5 text-[#8e8e93]' : 'bg-[#1c1c1e]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    task.completed ? 'border-[#64d2ff] bg-[#64d2ff] text-black' : 'border-white/20'
                  }`}
                  aria-hidden
                >
                  {task.completed ? '✓' : ''}
                </span>
                <span className={task.completed ? 'line-through decoration-[#8e8e93]' : ''}>
                  {task.title?.trim() || '(без названия)'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
