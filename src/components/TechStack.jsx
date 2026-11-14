import { useRef } from 'react'
import { m } from 'framer-motion'
import { techGroups, techHeading } from '../data/technologies'
import { TechIcon } from './ui/Icons'
import { sectionIntro, gsap, ScrollTrigger, useGSAP, MQ } from '../motion/gsap'

export default function TechStack() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      sectionIntro({ heading: q('h2')[0] })
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        // Staggered entrance per category.
        gsap.set(q('[data-tile]'), { autoAlpha: 0, y: 28 })
        gsap.set(q('[data-group-title]'), { autoAlpha: 0, y: 16 })
        q('[data-group]').forEach((group) => {
          ScrollTrigger.batch(group.querySelectorAll('[data-tile], [data-group-title]'), {
            start: 'top 88%',
            once: true,
            onEnter: (els) =>
              gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'expo.out', overwrite: true }),
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="skills" ref={root} aria-labelledby="skills-heading" className="section-pad bg-ink-2">
      <div className="container-page">
        <h2 id="skills-heading" className="text-h2 max-w-[16ch] text-fg">
          {techHeading}
        </h2>

        <div className="mt-16 divide-y divide-line border-y border-line lg:mt-24">
          {techGroups.map((group) => (
            <div key={group.title} data-group className="grid gap-6 py-10 lg:grid-cols-12 lg:gap-10 lg:py-12">
              <h3 data-group-title className="text-h3 text-fg lg:col-span-3">
                {group.title}
              </h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-9 xl:grid-cols-4">
                {group.items.map((item) => (
                  <m.li
                    key={item.name}
                    data-tile
                    tabIndex={0}
                    whileHover="hover"
                    whileFocus="hover"
                    initial="rest"
                    animate="rest"
                    variants={{ rest: {}, hover: {} }}
                    className="group relative flex min-h-[6.5rem] flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-line bg-card p-4 transition-colors duration-300 outline-none hover:border-line-strong focus-visible:border-accent sm:p-5"
                    style={{ '--brand': item.color }}
                  >
                    <m.span
                      variants={{ rest: { y: 0 }, hover: { y: -4 } }}
                      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                      className="text-muted transition-colors duration-300 group-hover:text-[var(--brand)] group-focus-visible:text-[var(--brand)]"
                    >
                      <TechIcon item={item} size={26} />
                    </m.span>
                    <span>
                      <span className="block text-[0.9688rem] leading-snug font-medium text-fg">{item.name}</span>
                      <span className="mt-1 block min-h-[2.25rem] text-[0.8125rem] leading-snug text-muted transition-opacity duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100">
                        {item.desc}
                      </span>
                    </span>
                  </m.li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
