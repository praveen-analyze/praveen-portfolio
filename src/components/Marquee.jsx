import { useRef } from 'react'
import { techNames } from '../data/technologies'
import { gsap, ScrollTrigger, useGSAP, MQ } from '../motion/gsap'

/** Technology names band. Drifts, speeds up with scroll velocity and follows scroll direction. */
export default function Marquee() {
  const root = useRef(null)
  const track = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const loop = gsap.to(track.current, { xPercent: -50, duration: 70, ease: 'none', repeat: -1 })
        let dir = 1
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
          onUpdate: (self) => {
            const v = self.getVelocity()
            if (v !== 0) dir = v > 0 ? 1 : -1
            gsap.to(loop, { timeScale: dir * gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 300), duration: 0.2, overwrite: true })
            gsap.to(loop, { timeScale: dir, duration: 1.4, delay: 0.2, ease: 'power2.out' })
          },
        })
        return () => st.kill()
      })
    },
    { scope: root },
  )

  const row = (
    <ul className="flex shrink-0">
      {techNames.map((n) => (
        <li key={n} className="flex items-center">
          <span className="px-[0.35em] font-display text-[clamp(2.5rem,6.5vw,6.5rem)] leading-none font-bold tracking-[-0.045em] whitespace-nowrap [font-stretch:75%]">{n}</span>
          <span aria-hidden className="px-[0.2em] font-display text-[clamp(2.5rem,6.5vw,6.5rem)] leading-none font-light text-accent-soft">/</span>
        </li>
      ))}
    </ul>
  )

  return (
    <div ref={root} className="overflow-hidden bg-accent py-6 text-paper lg:py-8">
      <p className="sr-only">Technologies: {techNames.join(', ')}</p>
      <div ref={track} aria-hidden className="flex w-max">
        {row}
        {row}
      </div>
    </div>
  )
}
