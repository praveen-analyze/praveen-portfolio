import { useRef, useState } from 'react'
import { person } from '../data/site'
import { gsap, useGSAP, matches, MQ } from '../motion/gsap'

/**
 * Short page entrance: the name and a progress line that tracks real readiness
 * (fonts loaded), no numbers. Then the sheet wipes up and the hero reveals.
 * Capped at ~1.6s so it never holds the page hostage.
 */
export default function Preloader({ onDone }) {
  const root = useRef(null)
  const line = useRef(null)
  const [gone, setGone] = useState(() => !matches(MQ.desktop))

  useGSAP(() => {
    // Desktop-only moment: touch devices and reduced motion go straight to the page (faster LCP).
    if (!matches(MQ.desktop)) {
      setGone(true)
      onDone?.()
      return
    }
    const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1200))])
    const fill = gsap.to(line.current, { scaleX: 0.7, duration: 0.9, ease: 'power2.out' })
    gsap.from(root.current.querySelectorAll('[data-pl-word]'), { yPercent: 110, duration: 0.8, stagger: 0.06, ease: 'expo.out' })
    fonts.then(() => {
      fill.kill()
      gsap
        .timeline({
          onComplete: () => setGone(true),
        })
        .to(line.current, { scaleX: 1, duration: 0.35, ease: 'power2.inOut' })
        .add(() => onDone?.(), '+=0.05')
        .to(root.current, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '<')
    })
  })

  if (gone) return null
  return (
    <div ref={root} aria-hidden className="fixed inset-0 z-[90] flex flex-col justify-end bg-ink p-[clamp(1rem,3.2vw,3.5rem)] text-paper">
      <p className="flex flex-wrap gap-x-[0.25em] overflow-hidden font-display text-[clamp(2.5rem,9vw,9rem)] leading-[0.9] font-bold tracking-[-0.04em] [font-stretch:78%]">
        {person.name.split(' ').map((w) => (
          <span key={w} data-pl-word className="inline-block">
            {w}
          </span>
        ))}
      </p>
      <div className="mt-8 h-px w-full bg-paper/15">
        <div ref={line} className="h-full origin-left scale-x-0 bg-accent" />
      </div>
    </div>
  )
}
