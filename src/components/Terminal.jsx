import { useEffect, useRef, useState } from 'react'
import { siReact, siNodedotjs, siMongodb, siWordpress, siTailwindcss, siElementor } from 'simple-icons'
import { terminal } from '../data/site'
import { BrandIcon } from './ui/Icons'
import { gsap, useGSAP, MQ, isReducedMotion } from '../motion/gsap'

const floating = [
  { icon: siReact, color: '#61DAFB', name: 'React', pos: 'left-[-1.25rem] top-[12%] lg:left-[-2.25rem]' },
  { icon: siNodedotjs, color: '#7CC26B', name: 'Node.js', pos: 'right-[-1rem] top-[-1.5rem] lg:right-[-1.75rem]' },
  { icon: siMongodb, color: '#5FC25A', name: 'MongoDB', pos: 'right-[-1.25rem] top-[46%] lg:right-[-2.5rem]' },
  { icon: siWordpress, color: '#4FA3D1', name: 'WordPress', pos: 'left-[-1rem] bottom-[24%] lg:left-[-2rem]' },
  { icon: siTailwindcss, color: '#06B6D4', name: 'Tailwind CSS', pos: 'left-[38%] bottom-[-1.5rem]' },
  { icon: siElementor, color: '#E2508A', name: 'Elementor', pos: 'right-[16%] bottom-[-1.25rem] hidden sm:flex' },
]

const snippet = [
  ['const', ' stack = {'],
  ['  cms', ": ['WordPress', 'Elementor'],"],
  ['  frontend', ": ['React.js', 'Tailwind CSS'],"],
  ['  backend', ": ['Node.js', 'Express.js'],"],
  ['  database', ": 'MongoDB',"],
  ['', '}'],
]

/** Types the terminal lines once the hero intro has played. */
function useTyped(lines, start) {
  const full = lines.flatMap((l) => [`$ ${l.cmd}`, l.out])
  const [shown, setShown] = useState(() => (isReducedMotion() ? full : []))
  const [cursorLine, setCursorLine] = useState(0)

  useEffect(() => {
    if (!start || isReducedMotion()) return undefined
    let cancelled = false
    setShown([])
    let li = 0
    let ci = 0
    const timers = []
    const tick = () => {
      if (cancelled || li >= full.length) return
      const isCmd = li % 2 === 0
      const line = full[li]
      if (isCmd && ci < line.length) {
        ci += 1
        const idx = li
        const txt = line.slice(0, ci)
        setShown((s) => {
          const next = [...s]
          next[idx] = txt
          return next
        })
        timers.push(setTimeout(tick, 34 + Math.random() * 40))
      } else {
        // outputs appear whole, like a real shell
        const idx = li
        setShown((s) => {
          const next = [...s]
          next[idx] = line
          return next
        })
        li += 1
        ci = 0
        setCursorLine(li)
        timers.push(setTimeout(tick, isCmd ? 180 : 520))
      }
    }
    timers.push(setTimeout(tick, 250))
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start])

  return { shown, cursorLine, done: shown.length === full.length && shown[full.length - 1] === full[full.length - 1], full }
}

export default function Terminal({ start }) {
  const root = useRef(null)
  const { shown, cursorLine, done, full } = useTyped(terminal, start)

  // Slow looping drift for the floating logos (desktop, motion allowed, not low-power).
  useGSAP(
    () => {
      const lowPower = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        if (lowPower) return
        gsap.utils.toArray('[data-float]', root.current).forEach((el, i) => {
          gsap.to(el, {
            y: i % 2 ? 10 : -12,
            x: i % 3 ? 6 : -6,
            rotate: i % 2 ? 4 : -4,
            duration: 4.5 + i * 0.7,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            delay: i * 0.3,
          })
        })
      })
      mm.add(MQ.motion, () => {
        gsap.from('[data-float]', { autoAlpha: 0, scale: 0.6, duration: 0.9, stagger: 0.08, delay: 0.9, ease: 'back.out(1.6)' })
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative mx-auto w-full max-w-[34rem]" data-hero-panel>
      {/* Accessible text version of the terminal */}
      <p className="sr-only">
        Terminal: {terminal.map((l) => `${l.cmd}: ${l.out}`).join('. ')}
      </p>

      <div aria-hidden className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-ink-2 shadow-[var(--shadow-lift)]">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="ml-3 font-mono text-[0.75rem] text-muted">~/praveen — zsh</span>
        </div>
        <div className="min-h-[15.5rem] px-5 py-5 font-mono text-[0.8125rem] leading-[1.75] sm:text-[0.875rem]">
          {full.map((_, i) => {
            const text = shown[i]
            if (text === undefined) return null
            const isCmd = i % 2 === 0
            return (
              <div key={i} className={isCmd ? 'text-fg' : 'mb-2 text-muted'}>
                {isCmd ? (
                  <>
                    <span className="text-accent">$</span>
                    {text.slice(1)}
                  </>
                ) : (
                  <span className="text-[#c9c9d1]">{text}</span>
                )}
                {i === cursorLine && !done && <span className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em] animate-pulse bg-accent" />}
              </div>
            )
          })}
          {done && (
            <div className="text-fg">
              <span className="text-accent">$</span> <span className="inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em] animate-pulse bg-accent" />
            </div>
          )}
        </div>
      </div>

      {/* Code snippet card, offset under the terminal */}
      <div
        aria-hidden
        className="relative z-10 -mt-6 ml-auto w-[86%] rounded-[var(--radius-card)] border border-line bg-card px-5 py-4 shadow-[var(--shadow-lift)] sm:-mt-10 sm:mr-[-1.5rem]"
      >
        <div className="mb-2 flex items-center justify-between font-mono text-[0.6875rem] text-muted">
          <span>stack.js</span>
          <span className="text-accent/80">●</span>
        </div>
        <pre className="overflow-hidden font-mono text-[0.75rem] leading-[1.7] sm:text-[0.8125rem]">
          {snippet.map(([k, v], i) => (
            <div key={i}>
              <span className={k === 'const' ? 'text-[#c3a6ff]' : 'text-accent'}>{k}</span>
              <span className="text-[#d4d4dc]">{v}</span>
            </div>
          ))}
        </pre>
      </div>

      {floating.map((f) => (
        <span
          key={f.name}
          data-float
          aria-hidden
          title={f.name}
          className={`absolute z-20 flex size-11 items-center justify-center rounded-xl border border-line bg-card shadow-[var(--shadow-lift)] sm:size-12 ${f.pos}`}
          style={{ color: f.color }}
        >
          <BrandIcon icon={f.icon} size={20} />
        </span>
      ))}
    </div>
  )
}
