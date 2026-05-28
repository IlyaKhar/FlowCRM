import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { ParallaxHero } from '../components/landing/ParallaxHero'

function FeatureBlock() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], [-40, 40])

  const items = [
    { title: 'Скорость', text: 'Go API + Supabase в реальном времени' },
    { title: 'Безопасность', text: 'JWT и RLS в базе' },
  ]

  return (
    <section ref={ref} className="border-t border-white/5 bg-[#050505] py-24">
      <motion.div style={{ x }} className="mx-auto grid max-w-3xl gap-6 px-6 md:grid-cols-2">
        {items.map(({ title, text }) => (
          <article key={title} className="glass rounded-3xl p-8">
            <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#8e8e93]">{text}</p>
          </article>
        ))}
      </motion.div>
    </section>
  )
}

/** Кнопки в стиле iOS: вторичная (стекло) и основная (белая) */
function NavAuthButtons({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Link
        to="/login"
        className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-[15px] font-medium text-white backdrop-blur-xl transition hover:bg-white/10 active:scale-[0.98]"
      >
        Вход
      </Link>
      <Link
        to="/register"
        className="rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold text-black transition hover:bg-white/90 active:scale-[0.98]"
      >
        Регистрация
      </Link>
    </div>
  )
}

export function LandingPage() {
  return (
    <div className="bg-black text-white">
      <nav className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-xl bg-black/40">
        <span className="text-[13px] font-semibold tracking-[0.12em] text-white/90">FLOWCRM</span>
        <NavAuthButtons />
      </nav>
      <ParallaxHero />
      <FeatureBlock />
    </div>
  )
}
