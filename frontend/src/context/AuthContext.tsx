import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { api } from '../lib/api'

type AuthContextValue = {
  user: User | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    if (error) throw new Error(mapAuthError(error.message))
    // seed в фоне — не блокируем вход на 20 сек из-за pooler
    void api.seed().catch(() => undefined)
  }, [])

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    })
    if (error) throw new Error(mapAuthError(error.message))
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      session,
      loading,
      signIn,
      signUp,
      signOut,
    }),
    [session, loading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth только внутри AuthProvider')
  return ctx
}

/** Понятные ошибки Supabase Auth на русском */
function mapAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid') && m.includes('email')) {
    return (
      'Email отклонён Supabase. Зайди в Dashboard → Authentication → Providers → Email: ' +
      'выключи Confirm email для теста или настрой SMTP (Resend). ' +
      'Без SMTP письма уходят только на email команды проекта.'
    )
  }
  if (m.includes('not authorized')) {
    return 'Этот email не в списке команды Supabase. Настрой SMTP или отключи Confirm email.'
  }
  if (m.includes('already registered')) {
    return 'Такой email уже зарегистрирован — войди или сбрось пароль.'
  }
  if (m.includes('rate limit')) {
    return (
      'Слишком много попыток регистрации (лимит Supabase). Подожди 15–60 мин или ' +
      'Authentication → Rate Limits → увеличь Email. Либо войди, если аккаунт уже создан.'
    )
  }
  if (m.includes('invalid login credentials')) {
    return (
      'Неверный email или пароль. Либо аккаунт не подтверждён: в Supabase Users сбрось пароль ' +
      'или SQL: update auth.users set email_confirmed_at = now() where email = \'твой@email.com\''
    )
  }
  return message
}
