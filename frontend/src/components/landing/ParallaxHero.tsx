import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Link } from 'react-router-dom'

/** Герой лендинга — только FlowCRM + подзаголовок, кнопки как на iPhone */
export function ParallaxHero() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yMid = useTransform(scrollYProgress, [0, 1], [0, 100])
  const yFront = useTransform(scrollYProgress, [0, 1], [0, 40])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2])

  return (
    <section ref={ref} className="relative min-h-[100vh] overflow-hidden bg-black pt-28">
      <motion.div
        style={{ y: yMid, opacity }}
        className="relative z-10 mx-auto max-w-6xl px-6 text-center"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8e8e93]">
          МИНИ CRM ДЛЯ БИЗНЕСА
        </p>
        <h1 className="mt-5 text-[clamp(2.75rem,10vw,4.5rem)] font-bold tracking-tight text-white">
          FlowCRM
        </h1>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/register"
            className="min-w-[140px] rounded-full bg-white px-8 py-3.5 text-[17px] font-semibold text-black transition hover:bg-white/90 active:scale-[0.98]"
          >
            Регистрация
          </Link>
          <Link
            to="/login"
            className="min-w-[140px] rounded-full border border-white/20 bg-white/5 px-8 py-3.5 text-[17px] font-semibold text-white backdrop-blur-xl transition hover:bg-white/10 active:scale-[0.98]"
          >
            Вход
          </Link>
        </div>
      </motion.div>

      <motion.div
        style={{ y: yFront }}
        className="relative z-20 mx-auto mt-16 max-w-sm px-6 md:max-w-md"
      >
        <div className="glass rounded-[2.5rem] p-3 shadow-2xl">
          <div className="rounded-[2rem] bg-[#1c1c1e] p-6">
            <p className="text-[11px] font-semibold text-[#8e8e93]">ПН, 30 ЯНВАРЯ</p>
            <h2 className="mt-1 text-3xl font-bold">Главная</h2>
            <div className="mt-6 rounded-3xl bg-[#2c2c2e] p-4">
              <p className="text-sm text-[#8e8e93]">Активная сделка</p>
              <p className="mt-1 font-semibold">Поставка оборудования</p>
              <div className="mt-4 flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <span
                    key={i}
                    className="h-2 flex-1 rounded-full"
                    style={{ background: i <= 5 ? '#64d2ff' : 'rgba(255,255,255,0.08)' }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="h-[30vh]" />
    </section>
  )
}
