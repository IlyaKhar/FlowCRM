import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await signUp(email, password, fullName)
      navigate('/login', { state: { message: 'Проверь почту и войди' } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка регистрации')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <form onSubmit={onSubmit} className="glass w-full max-w-md rounded-[2rem] p-8">
        <p className="text-xs tracking-widest text-[#8e8e93]">СДЕЛАЕМ ЭТО ВМЕСТЕ?</p>
        <h1 className="mt-2 text-3xl font-bold">Регистрация</h1>
        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
        <label className="mt-6 block text-sm text-[#8e8e93]">
          Имя
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#64d2ff]"
          />
        </label>
        <label className="mt-4 block text-sm text-[#8e8e93]">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#64d2ff]"
          />
        </label>
        <label className="mt-4 block text-sm text-[#8e8e93]">
          Пароль
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#64d2ff]"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full rounded-full bg-white py-4 font-semibold text-black disabled:opacity-50"
        >
          {loading ? 'Создаём…' : 'Создать аккаунт'}
        </button>
        <p className="mt-6 text-center text-sm text-[#8e8e93]">
          Уже есть аккаунт?{' '}
          <Link to="/login" className="text-[#64d2ff]">
            Войти
          </Link>
        </p>
      </form>
    </div>
  )
}
