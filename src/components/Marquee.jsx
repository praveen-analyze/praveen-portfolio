import { useRef } from 'react'
import { techNames } from '../data/technologies'
import { gsap, ScrollTrigger, useGSAP, MQ } from '../motion/gsap'

/** Technology names strip; drifts continuously and speeds up / reverses with scroll velocity. */
export default function Marquee() {
  const root = useRef(null)
  const track = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const loop = gsap.to(track.current, { xPercent: -50, duration: 60, ease: 'none', repeat: -1 })
        let dir = 1
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
          onUpdate: (self) => {
            const v = self.getVelocity()
            if (v !== 0) dir = v > 0 ? 1 : -1
            const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(v) / 400)
            gsap.to(loop, { timeScale: dir * boost, duration: 0.25, overwrite: true })
            gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25, ease: 'power2.out' })
          },
        })
        return () => st.kill()
      })
    },
    { scope: root },
  )

  const items = techNames.map((n) => (
    <li key={n} className="flex shrink-0 items-center gap-8 pr-8">
      <span className="font-display text-[clamp(1.5rem,3vw,2.5rem)] font-medium tracking-[-0.03em] whitespace-nowrap text-fg/85">{n}</span>
      <span aria-hidden className="size-1.5 rounded-full bg-accent" />
    </li>
  ))

  return (
    <div ref={root} className="overflow-hidden border-y border-line bg-ink-2 py-7">
      <p className="sr-only">Technologies: {techNames.join(', ')}</p>
      <div ref={track} aria-hidden className="flex w-max will-change-transform">
        <ul className="flex">{items}</ul>
        <ul className="flex">{items}</ul>
      </div>
    </div>
  )
}
