import { useRef } from 'react'
import { experience, experienceHeading } from '../data/experience'
import SectionHead from './SectionHead'
import { gsap, useGSAP, MQ, rise } from '../motion/gsap'

export default function Experience() {
  const root = useRef(null)
  const line = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(line.current, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: q('[data-tl]')[0], start: 'top 65%', end: 'bottom 65%', scrub: 0.5 } })
        q('[data-entry]').forEach((entry) => {
          gsap
            .timeline({ scrollTrigger: { trigger: entry, start: 'top 65%' } })
            .from(entry.querySelector('[data-node]'), { scale: 0, duration: 0.6, ease: 'back.out(2.2)' })
            .fromTo(entry.querySelector('[data-org]'), { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1 }, 0)
            .fromTo(entry.querySelectorAll('[data-rest] > *'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.05 }, 0.1)
        })
        gsap.to(q('[data-pulse]'), { scale: 2.6, autoAlpha: 0, duration: 1.8, ease: 'power2.out', repeat: -1, repeatDelay: 0.5 })
      })
      mm.add(MQ.reduced, () => {
        gsap.set(line.current, { scaleY: 1 })
        rise(q('[data-entry]'), { trigger: q('[data-tl]')[0], y: 0 })
      })
    },
    { scope: root },
  )

  return (
    <section id="experience" ref={root} aria-labelledby="experience-heading" className="bg-paper-2 py-[clamp(6rem,12vw,11rem)]">
      <div className="page">
        <SectionHead index="03" label="Experience" id="experience-heading">
          {experienceHeading}
        </SectionHead>

        <ol data-tl className="relative mt-16 lg:mt-24">
          <span aria-hidden className="absolute top-0 bottom-0 left-[5px] w-px bg-rule lg:left-[calc(25%-1px)]" />
          <span ref={line} aria-hidden className="absolute top-0 bottom-0 left-[5px] w-px origin-top bg-accent lg:left-[calc(25%-1px)]" />

          {experience.map((item) => (
            <li key={item.id} data-entry className={`relative grid gap-4 border-t border-rule py-10 pl-8 lg:grid-cols-12 lg:gap-8 lg:py-14 lg:pl-0 ${item.current ? 'border-ink' : ''}`}>
              <span data-node aria-hidden className="absolute top-12 left-0 flex size-[11px] items-center justify-center lg:top-16 lg:left-[calc(25%-6px)]">
                {item.current && <span data-pulse className="absolute inset-0 rounded-full bg-accent" />}
                <span className={`relative size-[11px] rounded-full ${item.current ? 'bg-accent' : 'border border-ink bg-paper-2'}`} />
              </span>

              <div className="flex flex-wrap items-start gap-2 lg:col-span-3 lg:flex-col lg:pr-8">
                <span className="meta text-graphite">{item.kind}</span>
                {item.current && <span className="meta rounded-full bg-accent px-2.5 py-1 text-paper">{item.currentLabel}</span>}
              </div>

              <div className="lg:col-span-9 lg:pl-10">
                <h3 data-org className={`text-[clamp(2rem,4.6vw,4.75rem)] font-extrabold tracking-[-0.045em] [font-stretch:76%] ${item.current ? 'text-ink' : 'text-ink/85'}`}>
                  {item.org}
                </h3>
                <div data-rest>
                  <p className="mt-3 font-display text-[clamp(1.125rem,1.4vw,1.5rem)] font-semibold tracking-[-0.02em] [font-stretch:90%]">
                    {item.role}
                    {item.location && <span className="font-sans font-normal text-graphite"> · {item.location}</span>}
                  </p>
                  {item.focus && (
                    <p className="meta mt-4 inline-flex items-center gap-2 text-accent">
                      <span aria-hidden className="h-px w-6 bg-accent" />
                      {item.focus}
                    </p>
                  )}
                  {item.points && (
                    <ul className={`mt-6 grid gap-x-10 text-[0.9375rem] text-ink ${item.points.length > 6 ? 'md:grid-cols-2' : 'md:grid-cols-2'}`}>
                      {item.points.map((p) => (
                        <li key={p} className="border-b border-rule py-2.5">{p}</li>
                      ))}
                    </ul>
                  )}
                  {item.summary && <p className="mt-4 text-graphite tabular">{item.summary}</p>}
                  {item.tags && (
                    <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1" aria-label="Technologies covered">
                      {item.tags.map((t, i) => (
                        <li key={t} className="meta text-ink">
                          {t}
                          {i < item.tags.length - 1 && <span aria-hidden className="pl-4 text-accent">/</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
