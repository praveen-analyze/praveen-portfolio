import { useRef } from 'react'
import { experience, experienceHeading } from '../data/experience'
import { sectionIntro, gsap, useGSAP, MQ } from '../motion/gsap'

const kindStyle = {
  Employment: 'border-accent/40 text-accent',
  Internship: 'border-line-strong text-fg',
  Training: 'border-line-strong text-muted',
  Education: 'border-line-strong text-muted',
}

export default function Experience() {
  const root = useRef(null)
  const line = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      sectionIntro({ heading: q('h2')[0] })
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        // The line draws as you scroll (scrubbed)…
        gsap.fromTo(
          line.current,
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: q('[data-timeline]')[0], start: 'top 70%', end: 'bottom 70%', scrub: 0.6 } },
        )
        // …and each entry reveals when the line reaches it.
        q('[data-entry]').forEach((entry) => {
          const dot = entry.querySelector('[data-dot]')
          const body = entry.querySelectorAll('[data-entry-body] > *')
          const tl = gsap.timeline({ scrollTrigger: { trigger: entry, start: 'top 70%', once: true } })
          tl.from(dot, { scale: 0, duration: 0.6, ease: 'back.out(2)' }).from(
            body,
            { autoAlpha: 0, x: 24, duration: 0.9, stagger: 0.07, ease: 'expo.out' },
            0.05,
          )
        })
        // Current role: subtle accent pulse on its marker.
        gsap.to(q('[data-pulse]'), { scale: 2.4, autoAlpha: 0, duration: 1.8, ease: 'power2.out', repeat: -1, repeatDelay: 0.6 })
      })
      mm.add(MQ.reduced, () => {
        gsap.set(line.current, { scaleY: 1 })
      })
    },
    { scope: root },
  )

  return (
    <section id="experience" ref={root} aria-labelledby="experience-heading" className="section-pad">
      <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <h2 id="experience-heading" className="text-h2 text-fg lg:sticky lg:top-32">
            {experienceHeading}
          </h2>
        </div>

        <ol data-timeline className="relative lg:col-span-8">
          {/* track + scrubbed progress line */}
          <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-line" />
          <span ref={line} aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-accent" />

          {experience.map((item) => (
            <li key={item.id} data-entry className="relative pb-16 pl-12 last:pb-0 sm:pl-16">
              <span data-dot aria-hidden className="absolute top-1.5 left-0 flex size-[15px] items-center justify-center">
                {item.current && <span data-pulse className="absolute inset-0 rounded-full bg-accent/50" />}
                <span className={`relative size-[15px] rounded-full border-2 ${item.current ? 'border-accent bg-accent' : 'border-line-strong bg-ink'}`} />
              </span>

              <div data-entry-body>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`label inline-flex min-h-7 items-center rounded-full border px-3 ${kindStyle[item.kind]}`}>{item.kind}</span>
                  {item.current && (
                    <span className="label inline-flex min-h-7 items-center gap-2 rounded-full bg-accent px-3 font-semibold text-accent-ink">
                      {item.currentLabel}
                    </span>
                  )}
                </div>

                <h3 className="mt-5 text-h3 text-fg">
                  {item.role}
                  <span className="block pt-1.5 font-sans text-[1.0625rem] font-normal tracking-normal text-muted">
                    {item.org}
                    {item.location && <span> · {item.location}</span>}
                  </span>
                </h3>

                {item.focus && (
                  <p className="mt-4 inline-flex items-center gap-2 text-[0.9375rem] text-fg">
                    <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                    {item.focus}
                  </p>
                )}

                {item.points && (
                  <ul className={`mt-6 grid gap-x-8 gap-y-2.5 text-[0.9688rem] text-muted ${item.points.length > 6 ? 'md:grid-cols-2' : ''}`}>
                    {item.points.map((p) => (
                      <li key={p} className="flex gap-3">
                        <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-line-strong" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {item.summary && <p className="mt-4 text-muted tabular">{item.summary}</p>}

                {item.tags && (
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies covered">
                    {item.tags.map((t) => (
                      <li key={t} className="rounded-full border border-line px-3 py-1 text-[0.8125rem] text-muted">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
