import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'

export function SettingsPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [company, setCompany] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api
      .profile()
      .then((p) => {
        setFullName(String(p.full_name ?? ''))
        setCompany(String(p.company ?? ''))
      })
      .catch(() => undefined)
  }, [])

  async function onSave(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.updateProfile({ full_name: fullName, company })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить')
    } finally {
      setLoading(false)
    }
  }

  async function logout() {
    try {
      await signOut()
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка выхода')
    }
  }

  return (
    <>
      <PageHeader title="Настройки" />
      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}
      <div className="mb-8 flex flex-col items-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-white/5 blur-xl" />
          <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#2c2c2e] text-4xl">
            🏋️
          </span>
        </div>
        <p className="mt-4 text-sm text-[#8e8e93]">{user?.email}</p>
      </div>
      <form onSubmit={onSave} className="space-y-4">
        <label className="block text-sm text-[#8e8e93]">
          Имя
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
          />
        </label>
        <label className="block text-sm text-[#8e8e93]">
          Компания
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#2c2c2e] py-4 font-medium disabled:opacity-50"
        >
          {loading ? 'Сохраняем…' : saved ? 'Сохранено ✓' : 'Сохранить'}
        </button>
      </form>
      <button
        type="button"
        onClick={logout}
        className="mt-8 w-full rounded-full border border-red-500/30 py-4 text-red-400"
      >
        Выйти
      </button>
    </>
  )
}
