import { useRef, useState } from 'react'
import { ArrowUpRight, Layers, MonitorSmartphone, PenTool } from 'lucide-react'
import { siWordpress } from 'simple-icons'
import { services } from '../data/site'
import { BrandIcon } from './ui/Icons'
import SectionHead from './SectionHead'
import { gsap, useGSAP, MQ, matches, rise } from '../motion/gsap'

const pad = (n) => String(n).padStart(2, '0')
// Presentation only: one icon per service, in the same order as the data.
const icons = [
  (p) => <Layers {...p} strokeWidth={1.4} />,
  (p) => <MonitorSmartphone {...p} strokeWidth={1.4} />,
  (p) => <BrandIcon icon={siWordpress} size={p.size} />,
  (p) => <PenTool {...p} strokeWidth={1.4} />,
]

/**
 * Four hover rows. Hover / focus opens the row (animated icon + its one-line text). On desktop a
 * large preview card follows the cursor; on touch every row is open.
 */
export default function Services() {
  const root = useRef(null)
  const card = useRef(null)
  const [hot, setHot] = useState(null)
  const move = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(q('[data-svc-line]'), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, stagger: 0.12, ease: 'expo.inOut', scrollTrigger: { trigger: q('[data-svc]')[0], start: 'top 80%' } })
        rise(q('[data-svc-title]'), { trigger: q('[data-svc]')[0], start: 'top 80%', stagger: 0.1, y: 40 })
      })
      mm.add(MQ.desktop, () => {
        const x = gsap.quickTo(card.current, 'x', { duration: 0.6, ease: 'power3' })
        const y = gsap.quickTo(card.current, 'y', { duration: 0.6, ease: 'power3' })
        move.current = (e) => {
          const r = root.current.getBoundingClientRect()
          x(e.clientX - r.left)
          y(e.clientY - r.top)
        }
        return () => (move.current = null)
      })
    },
    { scope: root },
  )

  const desktop = () => matches(MQ.desktop)

  return (
    <section
      id="services"
      ref={root}
      aria-labelledby="services-heading"
      onPointerMove={(e) => move.current?.(e)}
      className="relative overflow-hidden bg-paper py-[clamp(5rem,10vw,9rem)]"
    >
      {/* cursor-following preview (desktop, decorative) */}
      <div
        ref={card}
        aria-hidden
        className={`pointer-events-none absolute top-0 left-0 z-20 hidden -translate-x-1/2 -translate-y-1/2 lg:block ${hot === null ? 'scale-50 opacity-0' : 'scale-100 opacity-100'} transition-[opacity,scale] duration-500 ease-[var(--ease-out-expo)]`}
      >
        <div className="flex size-64 items-center justify-center rounded-full bg-accent text-paper">
          {hot !== null && <span className="animate-[spin_12s_linear_infinite]">{icons[hot]({ size: 110 })}</span>}
        </div>
      </div>

      <div className="page">
        <SectionHead index="06" label="Services" id="services-heading">
          {services.heading}
        </SectionHead>

        <ul data-svc className="mt-12 lg:mt-16">
          {services.items.map((s, i) => (
            <li
              key={s.title}
              className="group relative"
              tabIndex={0}
              onPointerEnter={() => desktop() && setHot(i)}
              onPointerLeave={() => setHot(null)}
              onFocus={() => setHot(i)}
              onBlur={() => setHot(null)}
            >
              <span data-svc-line aria-hidden className="block h-px w-full bg-ink" />
              <div className="grid items-center gap-x-6 gap-y-3 py-6 sm:grid-cols-[auto_1fr_auto] lg:py-8">
                <span className="flex items-center gap-4">
                  <span className="meta tabular text-graphite group-hover:text-accent group-focus:text-accent">{pad(i + 1)}</span>
                  <span className="flex size-14 items-center justify-center rounded-full bg-paper-2 text-ink transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-expo)] group-hover:-rotate-12 group-hover:bg-accent group-hover:text-paper group-focus:bg-accent group-focus:text-paper lg:size-16">
                    {icons[i]({ size: 26 })}
                  </span>
                </span>
                <div>
                  <h3
                    data-svc-title
                    className="text-[clamp(2rem,5vw,5.25rem)] leading-[0.9] font-extrabold tracking-[-0.05em] [font-stretch:75%] transition-[color,translate] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-3 group-hover:text-accent group-focus:text-accent"
                  >
                    {s.title}
                  </h3>
                  <div data-collapsible className="grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-expo)] [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus:grid-rows-[1fr] [@media(hover:hover)]:group-focus:opacity-100 [@media(hover:none)]:grid-rows-[1fr]">
                    <p className="overflow-hidden text-graphite">
                      <span className="block pt-2">{s.text}</span>
                    </p>
                  </div>
                </div>
                <ArrowUpRight size={40} strokeWidth={1.4} aria-hidden className="hidden text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:rotate-45 group-hover:text-accent sm:block" />
              </div>
            </li>
          ))}
          <li aria-hidden className="h-px bg-ink" />
        </ul>
      </div>
    </section>
  )
}
