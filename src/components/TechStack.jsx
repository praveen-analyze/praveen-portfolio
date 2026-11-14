import { useRef } from 'react'
import { m } from 'framer-motion'
import { techGroups, techHeading } from '../data/technologies'
import { TechIcon } from './ui/Icons'
import SectionHead from './SectionHead'
import { gsap, ScrollTrigger, useGSAP, MQ } from '../motion/gsap'

const pad = (n) => String(n).padStart(2, '0')

export default function TechStack() {
  const root = useRef(null)
  const track = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // Desktop: categories travel sideways while the section is pinned.
      mm.add(MQ.desktop, () => {
        const distance = () => track.current.scrollWidth - track.current.parentElement.clientWidth
        gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: q('[data-pin]')[0],
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
      })

      // Touch: staggered reveal per category.
      mm.add(MQ.light, () => {
        q('[data-group]').forEach((g) => {
          gsap.set(g.querySelectorAll('[data-item]'), { autoAlpha: 0, y: 16 })
          ScrollTrigger.batch(g.querySelectorAll('[data-item]'), {
            start: 'top 92%',
            once: true,
            onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.7, overwrite: true }),
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="skills" ref={root} aria-labelledby="skills-heading" className="bg-paper">
      <div data-pin className="flex min-h-[100svh] flex-col justify-center overflow-hidden py-[clamp(5rem,9vw,7rem)]">
        <div className="page">
          <SectionHead index="04" label="Skills" id="skills-heading">
            {techHeading}
          </SectionHead>
        </div>

        <div className="mt-12 lg:mt-16 lg:overflow-visible">
          <div ref={track} className="page flex flex-col gap-10 lg:w-max lg:max-w-none lg:flex-row lg:gap-0 lg:pr-[30vw]">
            {techGroups.map((g, gi) => (
              <div key={g.title} data-group className={`border-t border-ink pt-5 ${g.items.length > 4 ? "lg:w-[min(46rem,52vw)]" : "lg:w-[min(26rem,30vw)]"} lg:shrink-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pr-10 lg:pl-8`}>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-[clamp(1.75rem,2.6vw,2.75rem)] font-extrabold tracking-[-0.04em] [font-stretch:80%]">{g.title}</h3>
                  <span aria-hidden className="meta tabular text-accent">{pad(gi + 1)}</span>
                </div>
                <ul className={`mt-6 grid grid-cols-1 gap-x-8 sm:grid-cols-2 ${g.items.length > 4 ? "lg:grid-cols-2" : "lg:grid-cols-1"}`}>
                  {g.items.map((item) => (
                    <m.li
                      key={item.name}
                      data-item
                      whileHover="hover"
                      initial="rest"
                      animate="rest"
                      className="group flex items-center gap-4 border-b border-rule py-3"
                      style={{ '--brand': item.color }}
                    >
                      <m.span
                        variants={{ rest: { rotate: 0, y: 0, scale: 1 }, hover: { rotate: -10, y: -2, scale: 1.12 } }}
                        transition={{ type: 'spring', stiffness: 380, damping: 16 }}
                        className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-rule bg-paper-2 text-ink"
                      >
                        <TechIcon item={item} size={20} />
                      </m.span>
                      <span className="min-w-0">
                        <span className="block font-medium leading-tight">{item.name}</span>
                        <span className="block text-[0.8125rem] leading-snug text-graphite">{item.desc}</span>
                      </span>
                    </m.li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
