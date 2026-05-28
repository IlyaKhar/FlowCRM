import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-[#8e8e93]">
        Загрузка…
      </div>
    )
  }

  if (!session) return <Navigate to="/login" replace />
  return children
}
