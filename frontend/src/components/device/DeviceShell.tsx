import { NavLink } from 'react-router-dom'
import {
  Home,
  Users,
  Briefcase,
  CheckSquare,
  Rss,
  Settings,
} from 'lucide-react'

const nav = [
  { to: '/app', icon: Home, label: 'Главная', end: true },
  { to: '/app/leads', icon: Briefcase, label: 'Сделки' },
  { to: '/app/clients', icon: Users, label: 'Клиенты' },
  { to: '/app/tasks', icon: CheckSquare, label: 'Задачи' },
  { to: '/app/feed', icon: Rss, label: 'Лента' },
  { to: '/app/settings', icon: Settings, label: 'Настройки' },
]

/** Оболочка «айфон / макбук» — Dynamic Island + скругления */
export function DeviceShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-black px-4 py-6 md:flex md:items-center md:justify-center md:py-10">
      <div className="mx-auto w-full max-w-[420px] md:max-w-[1100px]">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#0a0a0a] shadow-[0_40px_120px_rgba(0,0,0,0.8)] md:grid md:min-h-[720px] md:grid-cols-[240px_1fr] md:rounded-[2rem]">
          {/* Dynamic Island — только на мобилке */}
          <div className="pointer-events-none absolute left-1/2 top-3 z-20 h-7 w-28 -translate-x-1/2 rounded-full bg-black md:hidden" />

          {/* Боковая навигация — десктоп (MacBook feel) */}
          <aside className="hidden border-r border-white/5 bg-[#111] p-5 md:flex md:flex-col">
            <p className="text-xs font-semibold tracking-widest text-[#8e8e93]">FLOWCRM</p>
            <nav className="mt-8 flex flex-1 flex-col gap-1">
              {nav.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-[#8e8e93] hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </nav>
          </aside>

          <div className="flex min-h-[640px] flex-col md:min-h-0">
            <main className="relative z-10 flex-1 overflow-y-auto px-5 pb-6 pt-12 md:px-8 md:pb-8 md:pt-8">
              <div className="pb-24 md:pb-0">{children}</div>
            </main>

            {/* Таб-бар внутри shell — не перекрывает кнопки */}
            <nav className="sticky bottom-0 z-20 flex shrink-0 items-center justify-around border-t border-white/5 bg-[#1c1c1e]/95 px-2 py-3 backdrop-blur-xl md:hidden">
              {nav.slice(0, 5).map(({ to, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `rounded-full p-3 transition ${isActive ? 'bg-white/15 text-[#64d2ff]' : 'text-[#8e8e93]'}`
                  }
                >
                  <Icon size={20} />
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </div>
  )
}
