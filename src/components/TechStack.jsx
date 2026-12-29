import { useRef, useState } from 'react'
import { techGroups, techHeading } from '../data/technologies'
import { TechIcon } from './ui/Icons'
import SectionHead from './SectionHead'
import { gsap, useGSAP, MQ, matches } from '../motion/gsap'

const all = techGroups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.title })))

/**
 * Logo field with category filter chips. Every logo is a large tile; hover / focus reveals
 * its name and short description. Filtering dims the other categories rather than removing
 * them, so every technology stays in the DOM and readable.
 */
export default function TechStack() {
  const root = useRef(null)
  const [active, setActive] = useState(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          q('[data-logo]'),
          { autoAlpha: 0, scale: 0.6, rotate: () => gsap.utils.random(-20, 20) },
          { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: { each: 0.025, from: 'random' }, scrollTrigger: { trigger: q('[data-field]')[0], start: 'top 80%' } },
        )
      })
    },
    { scope: root },
  )

  const tilt = (e) => {
    if (!matches(MQ.motion)) return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 24).toFixed(1)}deg`)
    el.style.setProperty('--rx', `${(-((e.clientY - r.top) / r.height - 0.5) * 24).toFixed(1)}deg`)
  }
  const untilt = (e) => {
    e.currentTarget.style.setProperty('--ry', '0deg')
    e.currentTarget.style.setProperty('--rx', '0deg')
  }

  return (
    <section id="skills" ref={root} aria-labelledby="skills-heading" className="bg-paper-2 py-[clamp(5rem,10vw,9rem)]">
      <div className="page">
        <SectionHead index="04" label="Skills" id="skills-heading">
          {techHeading}
        </SectionHead>

        <div className="mt-10 flex flex-wrap gap-2 lg:mt-14" role="group" aria-label="Filter by category">
          <button type="button" aria-pressed={active === null} onClick={() => setActive(null)} className={`meta min-h-11 rounded-full px-4 transition-colors ${active === null ? 'bg-ink text-paper' : 'border border-rule-strong hover:bg-ink hover:text-paper'}`}>
            All
          </button>
          {techGroups.map((g) => (
            <button
              key={g.title}
              type="button"
              aria-pressed={active === g.title}
              onClick={() => setActive(active === g.title ? null : g.title)}
              className={`meta min-h-11 rounded-full px-4 transition-colors ${active === g.title ? 'bg-accent text-paper' : 'border border-rule-strong hover:bg-ink hover:text-paper'}`}
            >
              {g.title}
            </button>
          ))}
        </div>

        <ul data-field className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8 lg:gap-3">
          {all.map((t) => {
            const dim = active && t.group !== active
            return (
              <li
                key={t.name}
                data-logo
                tabIndex={0}
                onPointerMove={tilt}
                onPointerLeave={untilt}
                onPointerUp={untilt}
                onPointerCancel={untilt}
                aria-label={`${t.name}: ${t.desc} (${t.group})`}
                className={`group relative aspect-square rounded-[var(--radius-sm)] bg-paper outline-none transition-[opacity,filter] duration-500 [perspective:600px] focus-visible:ring-2 focus-visible:ring-accent ${dim ? 'opacity-20 grayscale' : ''}`}
                style={{ '--brand': t.color === '#F5F5F5' ? '#111111' : t.color === '#B7FF5A' ? '#6D28D9' : t.color }}
              >
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 transition-transform duration-300 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]">
                  <span className="text-[var(--brand)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-2 group-hover:scale-110">
                    <TechIcon item={t} size={38} />
                  </span>
                  <span aria-hidden className="meta absolute inset-x-2 bottom-2 text-center text-[0.5625rem] leading-tight text-graphite opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                    {t.name}
                  </span>
                  {/* name + description always in the DOM for assistive tech and search engines */}
                  <span className="sr-only">
                    {t.name} — {t.desc}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
