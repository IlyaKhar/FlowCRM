import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

// Проверка .env при старте — иначе логин молча не работает
if (!url || !key || key.includes('...')) {
  console.error(
    '[FlowCRM] Заполни frontend/.env: VITE_SUPABASE_URL и полный VITE_SUPABASE_ANON_KEY (Supabase → API Keys)',
  )
}

export const supabase = createClient(url ?? '', key ?? '')
