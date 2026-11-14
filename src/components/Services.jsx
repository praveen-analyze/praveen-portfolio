import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { services } from '../data/site'
import SectionHead from './SectionHead'
import { gsap, useGSAP, MQ, rise } from '../motion/gsap'

const pad = (n) => String(n).padStart(2, '0')

/**
 * Four services as list rows. On hover/focus (fine pointers) a row opens to show its text;
 * on touch every row is open. The text is always in the DOM for screen readers.
 */
export default function Services() {
  const root = useRef(null)
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(q('[data-svc-line]'), { scaleX: 0, transformOrigin: 'left', duration: 1.2, stagger: 0.12, ease: 'expo.inOut', scrollTrigger: { trigger: q('[data-svc]')[0], start: 'top 80%', once: true } })
        rise(q('[data-svc-title]'), { trigger: q('[data-svc]')[0], start: 'top 80%', stagger: 0.1, y: 40 })
      })
    },
    { scope: root },
  )

  return (
    <section id="services" ref={root} aria-labelledby="services-heading" className="bg-paper py-[clamp(6rem,12vw,11rem)]">
      <div className="page">
        <SectionHead index="06" label="Services" id="services-heading">
          {services.heading}
        </SectionHead>

        <ul data-svc className="mt-16 lg:mt-24">
          {services.items.map((s, i) => (
            <li key={s.title} className="group relative" tabIndex={0}>
              <span data-svc-line aria-hidden className="block h-px w-full bg-ink" />
              <div className="grid gap-3 py-7 lg:grid-cols-12 lg:items-baseline lg:gap-8 lg:py-9">
                <span className="meta tabular text-graphite transition-colors duration-300 group-hover:text-accent group-focus:text-accent lg:col-span-1">{pad(i + 1)}</span>
                <h3
                  data-svc-title
                  className="font-display text-[clamp(2rem,5.4vw,5.75rem)] leading-[0.9] font-extrabold tracking-[-0.05em] transition-[color,font-stretch] duration-500 ease-[var(--ease-out-expo)] [font-stretch:75%] group-hover:text-accent group-focus:text-accent lg:col-span-9 [@media(hover:hover)]:group-hover:[font-stretch:92%]"
                >
                  {s.title}
                </h3>
                <ArrowUpRight
                  size={40}
                  strokeWidth={1.4}
                  aria-hidden
                  className="hidden justify-self-end text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:rotate-45 group-hover:text-accent lg:col-span-2 lg:block"
                />
                <div className="grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)] lg:col-span-6 lg:col-start-2 [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-focus:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
                  <p className="overflow-hidden text-lead text-graphite">{s.text}</p>
                </div>
              </div>
            </li>
          ))}
          <li aria-hidden className="h-px bg-ink" />
        </ul>
      </div>
    </section>
  )
}
