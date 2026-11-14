import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { services } from '../data/site'
import { sectionIntro, gsap, useGSAP, MQ } from '../motion/gsap'

export default function Services() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      sectionIntro({ heading: q('h2')[0] })
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(q('[data-service]'), {
          autoAlpha: 0,
          y: 40,
          duration: 1,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: q('[data-services]')[0], start: 'top 80%', once: true },
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="services" ref={root} aria-labelledby="services-heading" className="section-pad bg-ink-2">
      <div className="container-page">
        <h2 id="services-heading" className="text-h2 max-w-[16ch] text-fg">
          {services.heading}
        </h2>

        <ul data-services className="mt-16 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:mt-24">
          {services.items.map((s) => (
            <li
              key={s.title}
              data-service
              className="group relative flex min-h-[15rem] flex-col justify-between gap-10 bg-ink-2 p-7 transition-colors duration-500 hover:bg-card sm:p-10 lg:min-h-[19rem]"
            >
              <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
              <h3 className="flex items-start justify-between gap-6 text-[clamp(1.625rem,2.4vw,2.25rem)] leading-[1.08] text-fg">
                {s.title}
                <ArrowUpRight
                  size={26}
                  aria-hidden
                  className="mt-1 shrink-0 text-muted transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-accent"
                />
              </h3>
              <p className="max-w-[40ch] text-muted">{s.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
