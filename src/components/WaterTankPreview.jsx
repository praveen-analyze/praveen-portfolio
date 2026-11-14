import { useEffect, useRef, useState } from 'react'
import { CalendarCheck, LayoutDashboard, Users, Image as ImageIcon, Check } from 'lucide-react'
import { isReducedMotion } from '../motion/gsap'

/**
 * Coded "Interface preview" for the Water Tank Cleaning Management System.
 * Not a screenshot. Shows only the roles and the booking workflow from the brief,
 * and animates the workflow as a stepper while it is on screen. No names, prices,
 * numbers or payment UI.
 */
export default function WaterTankPreview({ project }) {
  const steps = project.workflow
  const root = useRef(null)
  const [step, setStep] = useState(() => (isReducedMotion() ? steps.length - 1 : 0))
  const [role, setRole] = useState(1)

  useEffect(() => {
    if (isReducedMotion()) return undefined
    let timer
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer)
      if (!e.isIntersecting) return
      timer = setInterval(() => setStep((s) => (s + 1) % steps.length), 1100)
    })
    io.observe(root.current)
    return () => {
      io.disconnect()
      clearInterval(timer)
    }
  }, [steps.length])

  const nav = [
    [LayoutDashboard, 'Dashboard'],
    [CalendarCheck, 'Bookings'],
    [Users, 'Staff'],
    [ImageIcon, 'Before / After'],
  ]

  return (
    <div ref={root} className="relative overflow-hidden rounded-[12px] bg-paper text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)] ring-1 ring-black/10">
      <span className="meta absolute top-3 right-3 z-10 rounded-full bg-accent px-2.5 py-1 text-[0.625rem] text-paper">Interface preview</span>
      <div className="grid min-h-[22rem] grid-cols-[auto_1fr] sm:min-h-[26rem]">
        <div aria-hidden className="hidden flex-col gap-1 border-r border-rule p-4 sm:flex">
          <span className="mb-4 h-3 w-20 rounded bg-ink/15" />
          {nav.map(([Icon, label], i) => (
            <span key={label} className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-[0.75rem] ${i === 1 ? 'bg-ink text-paper' : 'text-graphite'}`}>
              <Icon size={14} />
              {label}
            </span>
          ))}
        </div>

        <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
          {/* role switcher: the three roles from the brief */}
          <div className="flex flex-wrap gap-1.5 pr-28" role="group" aria-label="User roles">
            {project.roles.map((r, i) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(i)}
                aria-pressed={role === i}
                className={`meta min-h-8 rounded-full px-3 text-[0.625rem] transition-colors ${role === i ? 'bg-ink text-paper' : 'border border-rule-strong text-graphite hover:text-ink'}`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* animated booking workflow stepper */}
          <ol aria-label="Booking Workflow" className="flex flex-col gap-2">
            {steps.map((s, i) => {
              const done = i < step
              const now = i === step
              return (
                <li key={s} className="flex items-center gap-3">
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-[0.625rem] tabular transition-all duration-500 ${
                      done ? 'border-accent bg-accent text-paper' : now ? 'scale-110 border-accent text-accent' : 'border-rule-strong text-graphite'
                    }`}
                  >
                    {done ? <Check size={13} aria-hidden /> : i + 1}
                  </span>
                  <span className={`meta text-[0.6875rem] transition-colors duration-500 ${now ? 'text-accent' : done ? 'text-ink' : 'text-graphite'}`}>{s}</span>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </div>
  )
}
