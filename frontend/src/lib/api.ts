import { supabase } from './supabase'

const base = import.meta.env.VITE_API_URL ?? ''
const MAX_RETRIES = 3

async function authHeaders() {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Не авторизован')
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

/** Запрос к Go API с retry при 502 (Supabase pooler) */
async function request<T>(path: string, options: RequestInit = {}, attempt = 0): Promise<T> {
  const headers = await authHeaders()

  try {
    const res = await fetch(`${base}${path}`, {
      ...options,
      headers: { ...headers, ...(options.headers as Record<string, string>) },
    })

    if ((res.status === 502 || res.status === 503) && attempt < MAX_RETRIES - 1) {
      await sleep(3000 * (attempt + 1))
      return request<T>(path, options, attempt + 1)
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }))
      throw new Error((err as { error?: string }).error ?? 'Ошибка API')
    }
    return res.json() as Promise<T>
  } catch (e) {
    if (attempt < MAX_RETRIES - 1) {
      await sleep(3000 * (attempt + 1))
      return request<T>(path, options, attempt + 1)
    }
    throw e
  }
}

export type Lead = {
  id: string
  title: string
  status: string
  amount: number
  progress: number
  priority: string
  client_id?: string | null
}

export type Client = {
  id: string
  name: string
  email?: string
  phone?: string
  company?: string
}

export type Task = {
  id: string
  title: string
  completed: boolean
  due_date?: string | null
}

export type Activity = {
  id: string
  activity_type: string
  message: string
  created_at: string
}

export type Stats = {
  leads_total: number
  leads_active: number
  leads_won: number
  pipeline_sum: number
  tasks_total: number
  tasks_done: number
}

export const api = {
  stats: () => request<Stats>('/api/stats'),
  profile: () => request<Record<string, unknown>>('/api/profile'),
  updateProfile: (body: { full_name?: string; company?: string }) =>
    request<Record<string, unknown>>('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  seed: () => request<{ status: string }>('/api/seed', { method: 'POST' }),
  leads: {
    list: () => request<Lead[]>('/api/leads'),
    create: (body: Partial<Lead>) =>
      request<Lead>('/api/leads', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Partial<Lead>) =>
      request<Lead>(`/api/leads/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id: string) => request(`/api/leads/${id}`, { method: 'DELETE' }),
  },
  clients: {
    list: () => request<Client[]>('/api/clients'),
    create: (body: Partial<Client>) =>
      request<Client>('/api/clients', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Partial<Client>) =>
      request<Client>(`/api/clients/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id: string) => request(`/api/clients/${id}`, { method: 'DELETE' }),
  },
  tasks: {
    list: () => request<Task[]>('/api/tasks'),
    create: (body: Partial<Task>) =>
      request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Partial<Task>) =>
      request<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id: string) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
  },
  activities: {
    list: () => request<Activity[]>('/api/activities'),
    create: (body: { activity_type: string; message: string }) =>
      request<Activity>('/api/activities', { method: 'POST', body: JSON.stringify(body) }),
  },
}
